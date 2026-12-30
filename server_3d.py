import os
import io
import time
import uuid
import torch
import trimesh
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from hy3dgen.rembg import BackgroundRemover
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline

app = FastAPI(title="Studio IA 3D Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_DIR = os.path.abspath("outputs_3d")
os.makedirs(OUTPUT_DIR, exist_ok=True)

print("[Studio IA 3D] A carregar BackgroundRemover e Hunyuan3D-2mini na GPU...")
rembg = BackgroundRemover()
pipeline = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
    "tencent/Hunyuan3D-2mini",
    subfolder="hunyuan3d-dit-v2-mini",
    variant="fp16"
)
print("[Studio IA 3D] Motor 3D pronto na porta 8000!")

def clean_mesh_for_print(mesh: trimesh.Trimesh) -> trimesh.Trimesh:
    """Limpeza básica para impressão 3D: remove fragmentos soltos e corrige normais."""
    if isinstance(mesh, trimesh.Scene):
        mesh = mesh.dump(concatenate=True)
    mesh.update_faces(mesh.unique_faces())
    mesh.update_faces(mesh.nondegenerate_faces())
    mesh.remove_unreferenced_vertices()
    parts = mesh.split(only_watertight=False)
    if len(parts) > 1:
        mesh = max(parts, key=lambda m: len(m.faces))
    trimesh.repair.fix_normals(mesh)
    trimesh.repair.fill_holes(mesh)
    return mesh

def scale_mesh_to_mm(mesh: trimesh.Trimesh, target_height_mm: float) -> trimesh.Trimesh:
    """Redimensiona a malha para a altura desejada em mm (eixo Y) e assenta a base no zero."""
    if isinstance(mesh, trimesh.Scene):
        mesh = mesh.dump(concatenate=True)
    if target_height_mm <= 0:
        return mesh

    current_height = float(mesh.extents[1])
    if current_height > 0:
        scale_factor = target_height_mm / current_height
        mesh.apply_scale(scale_factor)

    # Centra em X e Z e encosta o fundo da peça em Y = 0
    bounds = mesh.bounds
    center_x = (bounds[0][0] + bounds[1][0]) / 2.0
    min_y = bounds[0][1]
    center_z = (bounds[0][2] + bounds[1][2]) / 2.0
    mesh.apply_translation([-center_x, -min_y, -center_z])
    return mesh

@app.get("/health")
def health():
    return {
        "status": "online",
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU",
        "model": "Hunyuan3D-2mini (fp16)"
    }

@app.post("/generate-3d")
async def generate_3d(
    image: UploadFile = File(...),
    steps: int = Form(30),
    resolution: int = Form(256),
    seed: int = Form(42),
    auto_clean: bool = Form(True),
    target_height_mm: float = Form(100.0)
):
    start = time.time()
    job_id = str(uuid.uuid4())[:8]

    contents = await image.read()
    pil_img = Image.open(io.BytesIO(contents)).convert("RGBA")
    pil_img = rembg(pil_img)

    raw_mesh = pipeline(
        image=pil_img,
        num_inference_steps=steps,
        octree_resolution=resolution,
        num_chunks=20000,
        generator=torch.manual_seed(seed),
        output_type="trimesh"
    )[0]

    mesh = clean_mesh_for_print(raw_mesh) if auto_clean else raw_mesh
    mesh = scale_mesh_to_mm(mesh, target_height_mm)

    glb_name = f"modelo_{job_id}.glb"
    stl_name = f"modelo_{job_id}.stl"
    glb_path = os.path.join(OUTPUT_DIR, glb_name)
    stl_path = os.path.join(OUTPUT_DIR, stl_name)

    mesh.export(glb_path)
    mesh.export(stl_path)

    extents = mesh.extents
    elapsed = round(time.time() - start, 1)
    return JSONResponse({
        "ok": True,
        "job_id": job_id,
        "elapsed_seconds": elapsed,
        "faces": int(len(mesh.faces)),
        "watertight": bool(mesh.is_watertight),
        "dimensions_mm": {
            "x": round(float(extents[0]), 1),
            "y": round(float(extents[1]), 1),
            "z": round(float(extents[2]), 1),
        },
        "glb_url": f"http://127.0.0.1:8000/files/{glb_name}",
        "stl_url": f"http://127.0.0.1:8000/files/{stl_name}",
    })

@app.get("/files/{filename}")
def get_file(filename: str):
    path = os.path.join(OUTPUT_DIR, os.path.basename(filename))
    if not os.path.isfile(path):
        return JSONResponse({"error": "Ficheiro não encontrado"}, status_code=404)
    return FileResponse(path)


@app.post("/modify-mesh")
async def modify_mesh(
    job_id: str = Form(...),
    target_height_mm: float = Form(100.0),
    target_faces: int = Form(0),
    smooth_iterations: int = Form(0),
):
    import glob, time, trimesh
    t0 = time.time()

    # Procura o ficheiro .glb ou .stl original gerado para este job_id
    candidates = glob.glob(f"**/modelo_{job_id}.stl", recursive=True) + glob.glob(f"**/modelo_{job_id}.glb", recursive=True)
    if not candidates:
        raise HTTPException(status_code=404, detail="Modelo original não encontrado no disco.")

    src_path = candidates[0]
    out_dir = os.path.dirname(src_path) or "."
    mesh = trimesh.load(src_path, force="mesh")

    # 1. Redução de polígonos (Otimização / Low-Poly)
    if target_faces > 0 and len(mesh.faces) > target_faces:
        try:
            mesh = mesh.simplify_quadric_decimation(face_count=target_faces)
        except Exception:
            try:
                mesh = mesh.simplify_quadric_decimation(target_faces)
            except Exception:
                pass

    # 2. Suavização da superfície (Smooth)
    if smooth_iterations > 0:
        try:
            trimesh.smoothing.filter_humphrey(mesh, alpha=0.1, beta=0.5, iterations=min(smooth_iterations, 10)); mesh.fix_normals()
        except Exception:
            pass

    # 3. Re-escala exata em milímetros e assenta na base
    if target_height_mm > 0:
        extents = mesh.extents
        current_h = float(extents[1]) if extents[1] > 0 else float(max(extents))
        if current_h > 0:
            mesh.apply_scale(target_height_mm / current_h)
        bounds = mesh.bounds
        mesh.apply_translation([
            -(bounds[0][0] + bounds[1][0]) / 2.0,
            -bounds[0][1],
            -(bounds[0][2] + bounds[1][2]) / 2.0,
        ])

    mod_id = f"{job_id}_m{int(time.time()) % 10000}"
    glb_path = os.path.join(out_dir, f"{mod_id}.glb")
    stl_path = os.path.join(out_dir, f"{mod_id}.stl")
    mesh.export(glb_path)
    mesh.export(stl_path)

    ext = mesh.extents
    base_url = "http://127.0.0.1:8000/files"
    return {
        "job_id": job_id,
        "glb_url": f"{base_url}/{mod_id}.glb",
        "stl_url": f"{base_url}/{mod_id}.stl",
        "faces": int(len(mesh.faces)),
        "watertight": bool(mesh.is_watertight),
        "elapsed_seconds": round(time.time() - t0, 2),
        "dimensions_mm": {
            "x": round(float(ext[0]), 1),
            "y": round(float(ext[1]), 1),
            "z": round(float(ext[2]), 1),
        },
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)




