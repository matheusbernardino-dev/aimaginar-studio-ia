import React, { useState, useEffect, useRef } from "react";
import "@google/model-viewer";

const API_3D = "http://127.0.0.1:8000";
const GUIDE_STORAGE_KEY = "studio3d_guide_dismissed";

const LOADING_STEPS = [
  "A isolar o objeto e remover o fundo...",
  "A gerar silhueta e volume na GPU...",
  "A refinar geometria (Hunyuan3D-2)...",
  "A limpar malha, escalar em mm e fechar (.STL)...",
];

const MATERIAL_PRESETS = [
  { name: "Cinza (Argila / Padrão)", color: "#9ca3af" },
  { name: "Branco (Resina)", color: "#e4e4e7" },
  { name: "Preto (PLA)", color: "#27272a" },
  { name: "Dourado", color: "#eab308" },
  { name: "Azul Suave", color: "#60a5fa" },
];

const GUIDE_STEPS = [
  {
    title: "1. Imagem de referência",
    text: "Usa uma imagem nítida, bem iluminada e de preferência com fundo neutro. Evita fios, bigodes ou detalhes muito finos em peças pequenas (< 80 mm), pois podem partir-se ou não sair bem na impressão.",
  },
  {
    title: "2. Altura final em milímetros",
    text: "Define aqui a altura real (ex.: 100 mm). O ficheiro .STL já sai à escala exata e com a base assentada no zero para o slicer.",
  },
  {
    title: "3. Passos e Resolução",
    text: "Para testar rápido, usa 192 / 256. Para a peça final pronta a imprimir, sobe para 384 (ou 512 em placas de 16 GB) e 40–50 passos.",
  },
  {
    title: "4. Ajuste Rápido e Exportação",
    text: "Depois de gerar, podes alterar a altura, reduzir polígonos (Low-Poly) ou suavizar a malha antes de descarregar o .GLB ou o .STL.",
  },
];

function Printer3DAnimation({ hasImage }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 select-none">
      <style>{`
        @keyframes gantryMove {
          0%, 14%   { transform: translateY(45px); }
          15%, 28%  { transform: translateY(36px); }
          29%, 42%  { transform: translateY(27px); }
          43%, 56%  { transform: translateY(18px); }
          57%, 70%  { transform: translateY(9px); }
          71%, 84%  { transform: translateY(0px); }
          88%, 94%  { transform: translateY(-10px); }
          100%      { transform: translateY(45px); }
        }
        @keyframes headSweep {
          0%   { transform: translateX(-42px); }
          14%  { transform: translateX(42px); }
          15%  { transform: translateX(42px); }
          28%  { transform: translateX(-42px); }
          29%  { transform: translateX(-38px); }
          42%  { transform: translateX(38px); }
          43%  { transform: translateX(34px); }
          56%  { transform: translateX(-34px); }
          57%  { transform: translateX(-28px); }
          70%  { transform: translateX(28px); }
          71%  { transform: translateX(20px); }
          84%  { transform: translateX(-20px); }
          90%, 96% { transform: translateX(0px); }
          100% { transform: translateX(-42px); }
        }
        @keyframes layer1Draw {
          0%      { stroke-dashoffset: 84; opacity: 1; }
          14%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes layer2Draw {
          0%, 14% { stroke-dashoffset: 84; opacity: 0; }
          15%     { stroke-dashoffset: 84; opacity: 1; }
          28%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes layer3Draw {
          0%, 28% { stroke-dashoffset: 76; opacity: 0; }
          29%     { stroke-dashoffset: 76; opacity: 1; }
          42%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes layer4Draw {
          0%, 42% { stroke-dashoffset: 68; opacity: 0; }
          43%     { stroke-dashoffset: 68; opacity: 1; }
          56%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes layer5Draw {
          0%, 56% { stroke-dashoffset: 56; opacity: 0; }
          57%     { stroke-dashoffset: 56; opacity: 1; }
          70%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes layer6Draw {
          0%, 70% { stroke-dashoffset: 40; opacity: 0; }
          71%     { stroke-dashoffset: 40; opacity: 1; }
          84%,90% { stroke-dashoffset: 0; opacity: 1; }
          97%,100%{ stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes nozzleGlow {
          0%, 84% { opacity: 1; transform: scale(1); }
          86%, 98%{ opacity: 0.15; transform: scale(0.7); }
          100%    { opacity: 1; transform: scale(1); }
        }
        .p3d-gantry { animation: gantryMove 6s ease-in-out infinite; }
        .p3d-head   { animation: headSweep 6s linear infinite; }
        .p3d-l1     { stroke-dasharray: 84; animation: layer1Draw 6s linear infinite; }
        .p3d-l2     { stroke-dasharray: 84; animation: layer2Draw 6s linear infinite; }
        .p3d-l3     { stroke-dasharray: 76; animation: layer3Draw 6s linear infinite; }
        .p3d-l4     { stroke-dasharray: 68; animation: layer4Draw 6s linear infinite; }
        .p3d-l5     { stroke-dasharray: 56; animation: layer5Draw 6s linear infinite; }
        .p3d-l6     { stroke-dasharray: 40; animation: layer6Draw 6s linear infinite; }
        .p3d-glow   { transform-origin: 120px 98px; animation: nozzleGlow 6s ease-in-out infinite; }
      `}</style>

      <svg
        viewBox="0 0 240 185"
        className="w-56 h-44 drop-shadow-[0_0_24px_rgba(99,102,241,0.18)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="filamentGrad" x1="78" y1="148" x2="162" y2="103" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <radialGradient id="bedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="120" cy="158" rx="76" ry="12" fill="url(#bedGlow)" />
        <rect x="30" y="24" width="5" height="134" rx="2.5" fill="#3f3f46" />
        <rect x="205" y="24" width="5" height="134" rx="2.5" fill="#3f3f46" />
        <rect x="24" y="22" width="192" height="4" rx="2" fill="#27272a" />
        <rect x="22" y="156" width="196" height="6" rx="3" fill="#52525b" />
        <rect x="44" y="162" width="152" height="3" rx="1.5" fill="#27272a" />

        <g stroke="url(#filamentGrad)" strokeWidth="6.5" strokeLinecap="round">
          <line x1="78" y1="148" x2="162" y2="148" className="p3d-l1" />
          <line x1="162" y1="139" x2="78" y2="139" className="p3d-l2" />
          <line x1="82" y1="130" x2="158" y2="130" className="p3d-l3" />
          <line x1="154" y1="121" x2="86" y2="121" className="p3d-l4" />
          <line x1="92" y1="112" x2="148" y2="112" className="p3d-l5" />
          <line x1="140" y1="103" x2="100" y2="103" className="p3d-l6" />
        </g>

        <g className="p3d-gantry">
          <rect x="35" y="45" width="170" height="4" fill="#3f3f46" />
          <rect x="35" y="65" width="170" height="4" fill="#3f3f46" />
          <rect x="28" y="41" width="9" height="32" rx="2" fill="#52525b" />
          <rect x="203" y="41" width="9" height="32" rx="2" fill="#52525b" />

          <g className="p3d-head">
            <path d="M 134 80 C 154 80, 148 56, 166 56" stroke="#52525b" strokeWidth="3" strokeLinecap="round" fill="none" />
            <rect x="103" y="33" width="34" height="11" rx="3" fill="#eab308" />
            <rect x="103" y="44" width="34" height="11" fill="#ec4899" />
            <rect x="103" y="55" width="34" height="11" fill="#8b5cf6" />
            <rect x="103" y="66" width="34" height="11" rx="3" fill="#4f46e5" />
            <rect x="112" y="77" width="16" height="11" rx="2" fill="#a1a1aa" />
            <path d="M 116 88 L 124 88 L 121.5 97 L 118.5 97 Z" fill="#e4e4e7" />
            <circle cx="120" cy="98" r="4.5" fill="#34d399" opacity="0.45" className="p3d-glow" />
            <circle cx="120" cy="98" r="2" fill="#6ee7b7" className="p3d-glow" />
          </g>
        </g>
      </svg>

      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-zinc-200">
          {hasImage
            ? "Imagem pronta — clica em Gerar Modelo 3D"
            : "O teu modelo 3D interativo vai aparecer aqui."}
        </p>
        <p className="text-xs text-zinc-500">
          {hasImage
            ? "Ajusta a altura e a qualidade à esquerda quando quiseres iniciar."
            : "Carrega uma imagem à esquerda para iniciar a geração em 3D."}
        </p>
      </div>
    </div>
  );
}

export default function Estudio3D() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [steps, setSteps] = useState(30);
  const [resolution, setResolution] = useState(256);
  const [targetHeightMm, setTargetHeightMm] = useState(100);
  const [autoClean, setAutoClean] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [serverOnline, setServerOnline] = useState(false);

  // Modificação instantânea pós-geração
  const [modFaces, setModFaces] = useState(0);
  const [modSmooth, setModSmooth] = useState(0);
  const [modifying, setModifying] = useState(false);

  // Guia interativo
  const [showGuide, setShowGuide] = useState(() => {
    try {
      return localStorage.getItem(GUIDE_STORAGE_KEY) !== "true";
    } catch {
      return true;
    }
  });
  const [guideStep, setGuideStep] = useState(0);

  // Controlos visuais (Cinza médio como padrão para realçar relevos)
  const [modelColor, setModelColor] = useState("#9ca3af");
  const [modelScale, setModelScale] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const viewerRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_3D}/health`);
        setServerOnline(res.ok);
      } catch {
        setServerOnline(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!loading) {
      setLoadingIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [loading]);

  const dismissGuideForever = () => {
    try {
      localStorage.setItem(GUIDE_STORAGE_KEY, "true");
    } catch {}
    setShowGuide(false);
  };

  const openGuide = () => {
    setGuideStep(0);
    setShowGuide(true);
  };

  const applyColorToViewer = (hexColor) => {
    setModelColor(hexColor);
    const mv = viewerRef.current;
    if (!mv || !mv.model || !mv.model.materials?.length) return;
    const r = parseInt(hexColor.slice(1, 3), 16) / 255;
    const g = parseInt(hexColor.slice(3, 5), 16) / 255;
    const b = parseInt(hexColor.slice(5, 7), 16) / 255;
    mv.model.materials.forEach((mat) => {
      mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1]);
    });
  };

  const handleResetView = () => {
    setModelScale(1);
    const mv = viewerRef.current;
    if (mv) {
      mv.cameraOrbit = "30deg 75deg 105%";
      mv.cameraTarget = "auto auto auto";
      mv.fieldOfView = "auto";
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setError("");
  };

  const handleClearImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerate = async () => {
    if (!file) {
      setError("Escolhe primeiro uma imagem para converter em 3D.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    setModFaces(0);
    setModSmooth(0);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("steps", String(steps));
      formData.append("resolution", String(resolution));
      formData.append("auto_clean", String(autoClean));
      formData.append("target_height_mm", String(targetHeightMm));

      const res = await fetch(`${API_3D}/generate-3d`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Erro no servidor 3D (${res.status})`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Não foi possível ligar ao motor 3D na porta 8000.");
    } finally {
      setLoading(false);
    }
  };

  const handleModifyMesh = async () => {
    if (!result?.job_id) return;
    setModifying(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("job_id", result.job_id);
      formData.append("target_height_mm", String(targetHeightMm));
      formData.append("target_faces", String(modFaces));
      formData.append("smooth_iterations", String(modSmooth));

      const res = await fetch(`${API_3D}/modify-mesh`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error(`Erro ao modificar malha (${res.status})`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Falha ao aplicar modificações na malha.");
    } finally {
      setModifying(false);
    }
  };

  const isHighQualitySlow = steps >= 45 || resolution >= 384;

  return (
    <div className="p-6 lg:p-8 max-w-[1560px] mx-auto text-white">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            <span className="text-indigo-400">AI</span>maginar 3D
          </h2>
          <p className="text-sm text-zinc-400">
            Converte qualquer imagem num modelo 3D pronto para impressão (.GLB e .STL).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={showGuide ? () => setShowGuide(false) : openGuide}
            className="px-3 py-1.5 rounded-full text-xs font-medium border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 transition cursor-pointer"
          >
            ? Guia
          </button>

          <span
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              serverOnline
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                : "bg-red-500/15 text-red-300 border-red-500/40"
            }`}
          >
            {serverOnline ? "● Motor 3D Online (8000)" : "● Motor 3D Offline"}
          </span>
        </div>
      </div>

      {showGuide && (
        <div className="mb-6 bg-indigo-950/30 border border-indigo-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                <span key={guideStep}>Passo {guideStep + 1} de {GUIDE_STEPS.length}</span>
              </span>
              <h3 className="text-sm font-semibold text-white">
                {GUIDE_STEPS[guideStep].title}
              </h3>
            </div>
            <p className="text-xs text-zinc-300 max-w-3xl">
              {GUIDE_STEPS[guideStep].text}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={guideStep === 0}
              onClick={() => setGuideStep((s) => Math.max(0, s - 1))}
              className="px-2.5 py-1.5 rounded-lg text-xs border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            {guideStep < GUIDE_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setGuideStep((s) => Math.min(GUIDE_STEPS.length - 1, s + 1))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                Próximo
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                Entendi
              </button>
            )}
            <button
              type="button"
              onClick={dismissGuideForever}
              className="px-2.5 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 underline cursor-pointer"
            >
              Não mostrar mais
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Painel Esquerdo: Configuração */}
        <div className="lg:col-span-4 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="block">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-zinc-300">
                Imagem de referência
              </span>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="text-xs text-zinc-400 hover:text-red-400 transition cursor-pointer"
                  title="Remover imagem"
                >
                  Remover ×
                </button>
              )}
            </div>

            <label className="group relative block border-2 border-dashed border-zinc-700 hover:border-indigo-500 rounded-xl p-3 text-center cursor-pointer transition bg-zinc-950/60 overflow-hidden">
              {previewUrl ? (
                <div className="relative flex items-center justify-center bg-zinc-900/80 rounded-xl p-2">
                  <img
                    src={previewUrl}
                    alt="Pré-visualização"
                    className="max-h-48 mx-auto rounded-lg object-contain shadow-md"
                  />
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 text-xs font-medium text-white">
                      Trocar imagem
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-zinc-400 text-sm">
                  Clica aqui para escolher uma imagem (.png, .jpg, .webp)
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Altura final no .STL (mm)</span>
                <span className="font-mono text-indigo-300">{targetHeightMm} mm</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={targetHeightMm}
                  onChange={(e) => setTargetHeightMm(Number(e.target.value) || 0)}
                  className="w-full bg-zinc-950 border border-zinc-700 focus:border-indigo-500 rounded-lg px-3 py-2 text-zinc-200 font-mono outline-none"
                />
                {[50, 100, 150].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTargetHeightMm(val)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      targetHeightMm === val
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                        : "bg-zinc-950 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Passos (qualidade)</span>
                <span className="font-mono text-indigo-300">{steps}</span>
              </div>
              <input
                type="range"
                min={15}
                max={50}
                step={5}
                value={steps}
                onChange={(e) => setSteps(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Resolução da malha</span>
                <span className="font-mono text-indigo-300">{resolution}</span>
              </div>
              <select
                value={resolution}
                onChange={(e) => setResolution(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-200"
              >
                <option value={192}>192 (Rápido / Teste)</option>
                <option value={256}>256 (Equilibrado — recomendado)</option>
                <option value={384}>384 (Alta densidade / Mais lento)</option>
              </select>
            </div>

            {isHighQualitySlow && (
              <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
                ⏱ Alta qualidade pode demorar 2–4 min dependendo da placa gráfica.
              </div>
            )}

            <label className="flex items-center gap-2 text-zinc-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={autoClean}
                onChange={(e) => setAutoClean(e.target.checked)}
                className="accent-indigo-500 w-4 h-4"
              />
              <span>Limpeza automática para impressão 3D (trimesh)</span>
            </label>
          </div>

          {error && (
            <div className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading || !serverOnline}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-zinc-700 disabled:to-zinc-700 disabled:text-zinc-400 shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            {loading ? "A esculpir modelo 3D..." : "Gerar Modelo 3D"}
          </button>
        </div>

        {/* Painel Direito: Visualizador 3D & Exportação */}
        <div className="lg:col-span-8 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 flex flex-col gap-4">
          <div
            className="flex-1 min-h-[460px] rounded-xl overflow-hidden border border-zinc-800 relative flex items-center justify-center"
            style={{
              background:
                "radial-gradient(ellipse at 50% 42%, #23232e 0%, #121218 68%, #09090d 100%)",
            }}
          >
            {/* Grelha subtil de mesa de impressão no fundo */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to top, black 0%, transparent 100%)",
              }}
            />

            {loading ? (
              <div className="relative z-10 flex flex-col items-center justify-center gap-5 px-6 text-center">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                  <div
                    className="absolute inset-2 rounded-full border-2 border-violet-500/20 border-b-violet-400 animate-spin"
                    style={{ animationDirection: "reverse", animationDuration: "1.6s" }}
                  />
                  <div className="w-3 h-3 rounded-full bg-indigo-400 animate-ping" />
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-semibold text-indigo-200 transition-all">
                    {LOADING_STEPS[loadingIdx]}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Processamento local na GPU
                  </p>
                </div>

                <div className="w-56 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 w-2/3 animate-pulse rounded-full" />
                </div>
              </div>
            ) : result?.glb_url ? (
              <>
                <model-viewer
                  key={result.glb_url}
                  ref={viewerRef}
                  src={result.glb_url}
                  alt="Modelo 3D gerado"
                  camera-controls
                  camera-orbit="30deg 75deg 105%"
                  auto-rotate={autoRotate ? "" : undefined}
                  shadow-intensity="1"
                  exposure="0.95"
                  scale={`${modelScale} ${modelScale} ${modelScale}`}
                  onLoad={() => applyColorToViewer(modelColor)}
                  style={{ width: "100%", height: "460px" }}
                />

                {/* Pistas de controlo + Botão Centrar vista */}
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 z-10">
                  <span className="px-2.5 py-1 rounded-lg bg-zinc-950/75 border border-zinc-800/80 text-[11px] text-zinc-400 backdrop-blur-sm">
                    Arrasta para rodar • Scroll para zoom
                  </span>
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="pointer-events-auto px-2.5 py-1 rounded-lg bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-700/80 text-[11px] font-medium text-zinc-200 backdrop-blur-sm transition cursor-pointer"
                    title="Repor posição e zoom da câmara"
                  >
                    Centrar vista
                  </button>
                </div>
              </>
            ) : (
              <div className="relative z-10">
                <Printer3DAnimation hasImage={Boolean(previewUrl)} />
              </div>
            )}
          </div>

          {result && (
            <>
              {/* Controlos Visuais */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-zinc-400 font-medium">Cor (preview):</span>
                  <div className="flex items-center gap-2">
                    {MATERIAL_PRESETS.map((preset) => (
                      <button
                        key={preset.color}
                        type="button"
                        title={preset.name}
                        onClick={() => applyColorToViewer(preset.color)}
                        className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                          modelColor === preset.color
                            ? "border-white ring-2 ring-indigo-400 ring-offset-2 ring-offset-zinc-950 scale-110"
                            : "border-zinc-700 hover:scale-110"
                        }`}
                        style={{ backgroundColor: preset.color }}
                      />
                    ))}
                  </div>

                  <span className="w-px h-5 bg-zinc-800 mx-0.5" />

                  <label
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer transition"
                    title="Escolher cor personalizada"
                  >
                    <input
                      type="color"
                      value={modelColor}
                      onChange={(e) => applyColorToViewer(e.target.value)}
                      className="w-4 h-4 bg-transparent border-0 cursor-pointer p-0"
                    />
                    <span className="text-[11px]">Cor livre</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-zinc-400">
                    <span>Zoom visual:</span>
                    <input
                      type="range"
                      min={0.5}
                      max={2}
                      step={0.1}
                      value={modelScale}
                      onChange={(e) => setModelScale(Number(e.target.value))}
                      className="w-24 accent-indigo-500"
                    />
                    <span className="font-mono text-zinc-200 w-9 text-right">{Math.round(modelScale * 100)}%</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setAutoRotate(!autoRotate)}
                    className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                      autoRotate
                        ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300"
                        : "bg-zinc-900 border-zinc-700 text-zinc-400"
                    }`}
                  >
                    {autoRotate ? "Rotação: ON" : "Rotação: OFF"}
                  </button>
                </div>
              </div>

              {/* Painel de Modificação da Malha */}
              <div className="bg-zinc-950/70 border border-indigo-500/25 rounded-xl p-3.5 flex flex-wrap items-end justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label className="block text-zinc-400 mb-1">Polígonos (Faces)</label>
                    <select
                      value={modFaces}
                      onChange={(e) => setModFaces(Number(e.target.value))}
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-200"
                    >
                      <option value={0}>Original (restaura malha base)</option>
                      <option value={150000}>Otimizado (150k faces)</option>
                      <option value={50000}>Leve para Slicer (50k)</option>
                      <option value={15000}>Low-Poly (15k)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-400 mb-1">
                      Suavizar: <span className="font-mono text-indigo-300">{modSmooth}</span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={1}
                      value={modSmooth}
                      onChange={(e) => setModSmooth(Number(e.target.value))}
                      className="w-28 accent-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleModifyMesh}
                  disabled={modifying}
                  className="px-4 py-2 rounded-lg font-medium bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 text-white transition cursor-pointer inline-flex items-center gap-2"
                >
                  {modifying && (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  )}
                  <span>{modifying ? "A aplicar..." : "Aplicar na Malha"}</span>
                </button>
              </div>

              {/* Mini-grelha de Métricas da Malha */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-3 py-2.5">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Tempo</span>
                  <span className="font-mono font-semibold text-zinc-200">⏱ {result.elapsed_seconds}s</span>
                </div>
                <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-3 py-2.5">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Polígonos</span>
                  <span className="font-mono font-semibold text-zinc-200">▲ {result.faces.toLocaleString()}</span>
                </div>
                <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-3 py-2.5">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Dimensões (mm)</span>
                  <span className="font-mono font-semibold text-indigo-300">
                    {result.dimensions_mm
                      ? `${result.dimensions_mm.x} × ${result.dimensions_mm.y} × ${result.dimensions_mm.z}`
                      : "—"}
                  </span>
                </div>
                <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl px-3 py-2.5">
                  <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Estado</span>
                  <span className={`font-semibold ${result.watertight ? "text-emerald-400" : "text-amber-400"}`}>
                    {result.watertight ? "✅ Malha fechada" : "⚠️ Verificar slicer"}
                  </span>
                </div>
              </div>

              {/* Botões de Exportação Equilibrados (grid-cols-2) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={result.glb_url}
                  download={`AImaginar_${result.job_id}.glb`}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-medium text-center border border-zinc-700 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-100 transition"
                >
                  Descarregar .GLB
                </a>
                <a
                  href={result.stl_url}
                  download={`AImaginar_${result.job_id}_${targetHeightMm}mm.stl`}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-center bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition"
                >
                  Descarregar .STL
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
