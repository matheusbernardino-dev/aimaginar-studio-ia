import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Download,
  Image as ImageIcon,
  Maximize2,
  Loader2,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Box,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
} from 'lucide-react';
import Estudio3D from './Estudio3D';

const API_URL = 'http://127.0.0.1:7865';

const ASPECT_RATIOS = [
  { id: '1:1', label: 'Quadrado (1:1)', value: '1024\u00d71024 <span style="color: grey;"> \u2223 1:1</span>' },
  { id: '16:9', label: 'Paisagem (16:9)', value: '1344\u00d7768 <span style="color: grey;"> \u2223 16:9</span>' },
  { id: '9:16', label: 'Vertical / Reels (9:16)', value: '768\u00d71344 <span style="color: grey;"> \u2223 9:16</span>' },
];

const STYLES = [
  { id: 'photo', label: 'Fotorrealista', styles: ['Fooocus Photograph', 'Fooocus Sharp'] },
  { id: 'cinema', label: 'Cinematográfico', styles: ['Fooocus Cinematic', 'Fooocus Sharp'] },
  { id: 'anime', label: 'Anime / Ilustração', styles: ['SAI Anime', 'Fooocus Semi Realistic'] },
  { id: 'digital', label: 'Arte Digital 3D', styles: ['SAI Digital Art', 'SAI 3D Model'] },
];

function Canvas2DAnimation() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 select-none">
      <style>{`
        @keyframes scanBeam {
          0%   { transform: translateY(0px); opacity: 0; }
          10%  { opacity: 0.9; }
          85%  { opacity: 0.9; }
          100% { transform: translateY(108px); opacity: 0; }
        }
        @keyframes drawMount1 {
          0%, 8%   { stroke-dashoffset: 180; opacity: 0.2; }
          45%, 88% { stroke-dashoffset: 0; opacity: 1; }
          98%, 100%{ stroke-dashoffset: 180; opacity: 0.2; }
        }
        @keyframes drawMount2 {
          0%, 22%  { stroke-dashoffset: 140; opacity: 0; }
          60%, 88% { stroke-dashoffset: 0; opacity: 1; }
          98%, 100%{ stroke-dashoffset: 140; opacity: 0; }
        }
        @keyframes sunPulse {
          0%, 100% { transform: scale(0.92); opacity: 0.65; }
          50%      { transform: scale(1.08); opacity: 1; }
        }
        @keyframes sparkFloat {
          0%, 100% { transform: translateY(0px) scale(0.8); opacity: 0.3; }
          50%      { transform: translateY(-6px) scale(1.15); opacity: 1; }
        }
        .c2d-scan   { animation: scanBeam 4.5s ease-in-out infinite; }
        .c2d-m1     { stroke-dasharray: 180; animation: drawMount1 5.5s ease-in-out infinite; }
        .c2d-m2     { stroke-dasharray: 140; animation: drawMount2 5.5s ease-in-out infinite; }
        .c2d-sun    { transform-origin: 156px 62px; animation: sunPulse 3.2s ease-in-out infinite; }
        .c2d-spark1 { transform-origin: 66px 52px; animation: sparkFloat 2.6s ease-in-out infinite; }
        .c2d-spark2 { transform-origin: 188px 42px; animation: sparkFloat 3.1s ease-in-out 0.6s infinite; }
      `}</style>

      <svg
        viewBox="0 0 240 165"
        className="w-60 h-44 drop-shadow-[0_0_24px_rgba(99,102,241,0.2)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="c2dGrad" x1="40" y1="130" x2="200" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <linearGradient id="scanGrad" x1="36" y1="0" x2="204" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
            <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#eab308" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.2" />
          </radialGradient>
        </defs>

        {/* Moldura da tela digital */}
        <rect x="34" y="24" width="172" height="116" rx="14" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
        <rect x="42" y="32" width="156" height="100" rx="8" fill="#09090b" stroke="#27272a" strokeWidth="1" />

        {/* Sol / Lua pulsante */}
        <circle cx="156" cy="62" r="13" fill="url(#sunGlow)" className="c2d-sun" />

        {/* Montanhas desenhadas em tempo real */}
        <path
          d="M 48 124 L 94 74 L 134 114 L 154 94 L 192 124"
          stroke="url(#c2dGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="c2d-m1"
        />
        <path
          d="M 64 124 L 112 88 L 146 124"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
          className="c2d-m2"
        />

        {/* Feixe de scan IA */}
        <g className="c2d-scan">
          <rect x="42" y="32" width="156" height="2.5" fill="url(#scanGrad)" />
        </g>

        {/* Faíscas criativas */}
        <path d="M66 44 L68 50 L74 52 L68 54 L66 60 L64 54 L58 52 L64 50 Z" fill="#818cf8" className="c2d-spark1" />
        <path d="M188 36 L189.5 40.5 L194 42 L189.5 43.5 L188 48 L186.5 43.5 L182 42 L186.5 40.5 Z" fill="#34d399" className="c2d-spark2" />
      </svg>

      <div className="text-center space-y-1">
        <h2 className="text-base font-semibold text-zinc-200">Nenhuma imagem gerada ainda</h2>
        <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
          Escreve o que imaginas na barra acima, escolhe o estilo artístico à esquerda e clica em Gerar Imagem.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('2d');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [imageCount, setImageCount] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [engineOnline, setEngineOnline] = useState(false);
  const [gallery, setGallery] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewIdx, setPreviewIdx] = useState(null);
  const [showFooocusGuide, setShowFooocusGuide] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);

  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch(`${API_URL}/config`, { method: 'GET' });
        if (res.ok) setEngineOnline(true);
      } catch {
        setEngineOnline(false);
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 3000);
    return () => clearInterval(interval);
  }, []);

  // Navegação por teclado no Lightbox (Setas + ESC)
  useEffect(() => {
    if (previewIdx === null) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewIdx(null);
      if (e.key === 'ArrowRight') {
        setPreviewIdx((prev) => (prev + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft') {
        setPreviewIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewIdx, gallery.length]);

  const extractImagesDeep = (obj) => {
    const results = [];
    const walk = (val) => {
      if (!val) return;
      if (typeof val === 'string') {
        if (/\.(png|jpg|jpeg|webp)$/i.test(val) && !val.includes('gradio')) {
          results.push(val);
        }
      } else if (Array.isArray(val)) {
        val.forEach(walk);
      } else if (typeof val === 'object') {
        if (val.url && typeof val.url === 'string' && /\.(png|jpg|jpeg|webp)/i.test(val.url)) {
          results.push(val.url);
        } else if (val.name && typeof val.name === 'string' && /\.(png|jpg|jpeg|webp)/i.test(val.name)) {
          results.push(val.name);
        } else {
          Object.values(val).forEach(walk);
        }
      }
    };
    walk(obj);
    return [...new Set(results)];
  };

  const fetchLatestFromLog = async (count) => {
    const today = new Date().toISOString().split('T')[0];
    const logUrl = `${API_URL}/file=outputs/${today}/log.html?t=${Date.now()}`;
    const res = await fetch(logUrl);
    if (!res.ok) return [];
    const html = await res.text();
    const matches = [...html.matchAll(/src="([^"]+\.(?:png|jpg|jpeg|webp))"/gi)];
    return matches.slice(0, count).map((m) => `${API_URL}/file=outputs/${today}/${m[1]}`);
  };

  const callGradioWS = (fnIndex, data, sessionHash) => {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket('ws://127.0.0.1:7865/queue/join');
      let captured = [];

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.msg === 'send_hash') {
          ws.send(JSON.stringify({ fn_index: fnIndex, session_hash: sessionHash }));
        } else if (msg.msg === 'send_data') {
          ws.send(JSON.stringify({ fn_index: fnIndex, session_hash: sessionHash, data }));
        } else if (msg.msg === 'process_generating' && msg.output?.data) {
          const found = extractImagesDeep(msg.output.data);
          if (found.length > 0) captured = found;
        } else if (msg.msg === 'process_completed') {
          ws.close();
          if (msg.success) {
            const finalFound = extractImagesDeep(msg.output?.data);
            resolve(finalFound.length > 0 ? finalFound : captured);
          } else {
            reject(new Error('Erro interno no processamento do Fooocus.'));
          }
        }
      };

      ws.onerror = () => {
        ws.close();
        reject(new Error('Falha na ligação WebSocket com o Fooocus.'));
      };
    });
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating || !engineOnline) return;

    setIsGenerating(true);
    setErrorMsg('');

    try {
      const cfgRes = await fetch(`${API_URL}/config`);
      const cfg = await cfgRes.json();

      const taskDep = cfg.dependencies.find((d) => d.inputs && d.inputs.length > 100);
      if (!taskDep) throw new Error('Endpoint principal do Fooocus não encontrado.');

      const taskFnIndex = cfg.dependencies.indexOf(taskDep);

      const compMap = {};
      cfg.components.forEach((c) => {
        compMap[c.id] = c.props?.value !== undefined ? c.props.value : null;
      });

      const payloadData = taskDep.inputs.map((id) => compMap[id]);

      payloadData[0] = null;
      payloadData[1] = false;
      payloadData[2] = prompt;
      payloadData[3] = '';
      payloadData[4] = selectedStyle.styles;
      payloadData[5] = 'Lightning';
      payloadData[6] = aspectRatio.value;
      payloadData[7] = imageCount;
      payloadData[8] = 'png';
      payloadData[9] = Math.floor(Math.random() * 1000000000);
      payloadData[10] = false;

      const sessionHash = Math.random().toString(36).substring(2, 12);

      await callGradioWS(taskFnIndex, payloadData, sessionHash);
      let imageUrls = await callGradioWS(taskFnIndex + 1, [null], sessionHash);

      if (!imageUrls || imageUrls.length === 0) {
        imageUrls = await fetchLatestFromLog(imageCount);
      }

      setIsGenerating(false);

      if (imageUrls && imageUrls.length > 0) {
        const newItems = imageUrls.map((rawPath) => {
          const finalUrl = rawPath.startsWith('http')
            ? rawPath
            : `${API_URL}/file=${rawPath.replace(/\\/g, '/')}`;

          return {
            id: Date.now() + Math.random(),
            url: finalUrl,
            prompt,
            style: selectedStyle.label,
            ratio: aspectRatio.id,
          };
        });
        setGallery((prev) => [...newItems, ...prev]);
      } else {
        setErrorMsg('A imagem foi guardada na pasta outputs, mas não foi possível lê-la.');
      }
    } catch (err) {
      setIsGenerating(false);
      setErrorMsg(err.message);
    }
  };

  const deleteFilesFromDisk = async (urls) => {
    try {
      await fetch('/api/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paths: urls }),
      });
    } catch {
      // Ignora caso esteja a correr em modo dev (vite) sem o server.py
    }
  };

  const handleDeleteImage = async (item) => {
    await deleteFilesFromDisk([item.url]);
    setGallery((prev) => prev.filter((img) => img.id !== item.id));
    setPreviewIdx(null);
  };

  const handleClearGallery = async () => {
    const allUrls = gallery.map((img) => img.url);
    await deleteFilesFromDisk(allUrls);
    setGallery([]);
    setPreviewIdx(null);
  };

  const activePreview = previewIdx !== null ? gallery[previewIdx] : null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500/30">
      <aside className="w-full md:w-80 bg-zinc-900/80 border-b md:border-b-0 md:border-r border-zinc-800/80 p-6 flex flex-col justify-between backdrop-blur-xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="group w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 transition-transform duration-300 hover:rotate-12 hover:scale-105">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none"><span className="text-indigo-400">AI</span>maginar</h1>
                <span className="text-[11px] text-zinc-400 font-medium">Por Matheus Bernardino</span>
              </div>
            </div>
          </div>

          {/* Seletor de Abas: 2D / 3D com deslize suave */}
          <div className="relative grid grid-cols-2 p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl overflow-hidden">
            <div
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25 transition-transform duration-300 ease-out ${
                activeTab === '3d' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => setActiveTab('2d')}
              className={`relative z-10 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                activeTab === '2d' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Estúdio 2D</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('3d')}
              className={`relative z-10 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                activeTab === '3d' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>Estúdio 3D</span>
            </button>
          </div>

          {activeTab === '2d' ? (
            <>
              <div className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                engineOnline
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              }`}>
                {engineOnline ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Motor GPU Pronto (Local)</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                    <span>A carregar modelo...</span>
                  </>
                )}
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" /> Estilo Artístico
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStyle(st)}
                      className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ease-out border cursor-pointer hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-md hover:shadow-indigo-500/10 active:scale-[0.98] ${
                        selectedStyle.id === st.id
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-sm'
                          : 'bg-zinc-950/50 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Formato da Imagem
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {ASPECT_RATIOS.map((ar) => (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => setAspectRatio(ar)}
                      className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ease-out border cursor-pointer hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-md hover:shadow-indigo-500/10 active:scale-[0.98] ${
                        aspectRatio.id === ar.id
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                          : 'bg-zinc-950/50 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      {ar.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Imagens por geração
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setImageCount(num)}
                      className={`py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                        imageCount === num
                          ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300'
                          : 'bg-zinc-950/50 border-zinc-800/80 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {num} {num === 1 ? 'Imagem' : 'Imagens'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowFooocusGuide(true)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 hover:border-indigo-500/40 text-xs font-medium text-zinc-300 flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                title="Ver guia rápido e abrir o Fooocus (FaceSwap / Inpaint)"
              >
                <span>Modo Avançado (FaceSwap / Inpaint)</span>
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              </button>
            </>
          ) : (
            <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-xs text-zinc-400 leading-relaxed space-y-2">
              <p className="font-semibold text-zinc-200">Modo Impressão 3D</p>
              <p>Carrega qualquer imagem PNG/JPG limpa (de preferência com fundo neutro) para gerar a malha `.STL` pronta para o slicer.</p>
            </div>
          )}
        </div>

        <footer className="pt-5 mt-6 border-t border-zinc-800/80 text-[11px] text-zinc-500 space-y-2">
          <p>
            {activeTab === '2d'
              ? 'Dica: Descreve a cena em inglês para resultados ainda mais detalhados.'
              : 'Motor 3D local: Hunyuan3D-2mini (porta 8000).'}
          </p>
          <div className="flex items-center justify-between pt-1 text-[10px] text-zinc-600">
            <span>v1.0 • © 2026 Matheus Bernardino</span>
            <button
              type="button"
              onClick={() => setShowLegalModal(true)}
              className="text-zinc-500 hover:text-indigo-400 underline underline-offset-2 transition-colors cursor-pointer"
            >
              Termos &amp; Privacidade
            </button>
          </div>
        </footer>
      </aside>

      <div className={activeTab === '3d' ? 'flex-1 overflow-y-auto bg-zinc-950 block' : 'hidden'}>
        <Estudio3D />
      </div>

      <main className={activeTab === '2d' ? 'flex-1 flex flex-col h-screen overflow-hidden' : 'hidden'}>
        <header className="p-6 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md z-10">
          <form onSubmit={handleGenerate} className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Descreve a imagem que queres criar... (ex: futuristic city at sunset, cyberpunk, 8k)"
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl px-5 py-4 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={!engineOnline || isGenerating || !prompt.trim()}
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm text-white shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all duration-200 shrink-0 cursor-pointer hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/40 active:scale-95"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>A Criar...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Gerar Imagem</span>
                </>
              )}
            </button>
          </form>

          {errorMsg && (
            <div className="max-w-4xl mx-auto mt-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </header>

        <section className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto">
            {gallery.length > 0 && (
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-zinc-400">
                  {gallery.length} {gallery.length === 1 ? 'imagem gerada' : 'imagens geradas'} nesta sessão
                </span>
                <button
                  type="button"
                  onClick={handleClearGallery}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-red-500/15 border border-zinc-800 hover:border-red-500/30 text-zinc-400 hover:text-red-400 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Apagar tudo</span>
                </button>
              </div>
            )}

            {isGenerating && (
              <div className="mb-8 p-8 rounded-3xl border border-indigo-500/30 bg-indigo-500/5 flex flex-col items-center justify-center text-center">
                <div className="relative w-14 h-14 flex items-center justify-center mb-3">
                  <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                  <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <p className="text-sm font-medium text-indigo-200">A renderizar na placa gráfica...</p>
                <p className="text-xs text-zinc-400 mt-1">Isto demora apenas alguns segundos.</p>
              </div>
            )}

            {gallery.length === 0 && !isGenerating ? (
              <div className="h-[60vh] flex flex-col items-center justify-center text-center">
                <Canvas2DAnimation />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => setPreviewIdx(idx)}
                    className="group relative rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800/80 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-indigo-500/15 hover:border-indigo-500/50 cursor-zoom-in"
                  >
                    <img
                      src={item.url}
                      alt={item.prompt}
                      className="w-full h-72 object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                      <p className="text-xs text-zinc-200 line-clamp-2 mb-3 font-medium">{item.prompt}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] px-2 py-1 rounded-md bg-zinc-800/90 text-zinc-300">
                          {item.style} - {item.ratio}
                        </span>
                        <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleDeleteImage(item)}
                            className="p-2 rounded-lg bg-zinc-800/90 hover:bg-red-600 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                            title="Apagar do disco"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewIdx(idx)}
                            className="p-2 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-white transition-colors cursor-pointer"
                            title="Ampliar"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                          <a
                            href={item.url}
                            download={`AImaginar-${item.id}.png`}
                            className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                            title="Guardar Imagem"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Modal: Guia Rápido do Modo Avançado (Fooocus) */}
      {showFooocusGuide && (
        <div
          onClick={() => setShowFooocusGuide(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  Guia Rápido
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  Como usar o Modo Avançado (Fooocus)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFooocusGuide(false)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                <p className="font-semibold text-indigo-300 mb-1">
                  1. Criar boneco com o rosto de alguém (FaceSwap)
                </p>
                <p>
                  Marca a caixa <strong>Input Image</strong> em baixo → abre a aba <strong>Image Prompt</strong> → marca <strong>Advanced</strong> → seleciona <strong>FaceSwap</strong>. Carrega a foto do rosto e escreve no prompt o corpo, roupa e objetos (ex.: <em>"muscular barber holding scissors, 3d toy figurine, white background"</em>).
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                <p className="font-semibold text-emerald-300 mb-1">
                  2. Alterar roupas, poses ou corrigir detalhes (Inpaint)
                </p>
                <p>
                  Marca <strong>Input Image</strong> → abre a aba <strong>Inpaint or Outpaint</strong> → carrega a imagem, pinta com o pincel só a zona que queres mudar e descreve o que deve aparecer ali.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800/80">
                <p className="font-semibold text-amber-300 mb-1">
                  3. Dica de ouro antes de levar para o Estúdio 3D
                </p>
                <p>
                  Pede sempre <strong>fundo branco ou neutro</strong> e boa iluminação. Depois guarda a imagem gerada e carrega-a na aba <strong>Estúdio 3D</strong> aqui no AImaginar para gerar o <code>.STL</code>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800">
              <a
                href="/guia-fooocus.html"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <span className="underline decoration-indigo-500/40 underline-offset-4 group-hover:decoration-indigo-300">
                  Guia Completo &amp; Resolução de Bugs
                </span>
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
              </a>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowFooocusGuide(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
                >
                  Fechar
                </button>
              <a
                href={API_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowFooocusGuide(false)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition"
              >
                <span>Abrir Fooocus Agora</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Termos de Uso e Privacidade Offline */}
      {showLegalModal && (
        <div
          onClick={() => setShowLegalModal(false)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Termos de Uso &amp; Privacidade</h3>
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <p>
                <strong className="text-emerald-400">Privacidade 100% Offline:</strong> O AImaginar corre inteiramente no teu computador. Nenhuma foto, prompt ou modelo 3D é enviado para servidores externos ou recolhido por terceiros.
              </p>
              <p>
                <strong className="text-indigo-300">Responsabilidade de Uso:</strong> O utilizador é o único responsável pelas imagens carregadas e pelos modelos gerados (incluindo direitos de imagem de terceiros ao usar ferramentas como FaceSwap).
              </p>
              <p>
                <strong className="text-amber-300">Propriedade e Redistribuição:</strong> A interface, automações e integração do <strong>AImaginar</strong> são propriedade exclusiva de Matheus Bernardino. É estritamente proibida a revenda, aluguer ou redistribuição comercial deste software por terceiros sem autorização prévia por escrito.
              </p>
              <p className="text-zinc-500">
                AImaginar v1.0 — Desenvolvido por Matheus Bernardino. Os motores de IA open-source executados localmente mantêm as suas respetivas licenças originais.
              </p>
            </div>
            <div className="flex justify-end pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowLegalModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox com navegação por setas e teclado */}
      {activePreview && (
        <div
          onClick={() => setPreviewIdx(null)}
          className="fixed inset-0 bg-black/92 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4"
        >
          {/* Barra superior do Lightbox */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between mb-3 px-2 text-xs text-zinc-300"
          >
            <span className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 font-mono">
              {previewIdx + 1} / {gallery.length}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={activePreview.url}
                download={`AImaginar-${activePreview.id}.png`}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Guardar</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewIdx(null)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
                title="Fechar (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Imagem + Setas */}
          <div className="relative flex items-center justify-center w-full max-w-5xl">
            {gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-2 sm:left-4 p-3 rounded-full bg-zinc-900/80 hover:bg-indigo-600 border border-zinc-700 text-white transition cursor-pointer z-10"
                title="Anterior (←)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <img
              src={activePreview.url}
              alt={activePreview.prompt}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[80vh] rounded-2xl shadow-2xl border border-zinc-800 object-contain"
            />

            {gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewIdx((prev) => (prev + 1) % gallery.length);
                }}
                className="absolute right-2 sm:right-4 p-3 rounded-full bg-zinc-900/80 hover:bg-indigo-600 border border-zinc-700 text-white transition cursor-pointer z-10"
                title="Próxima (→)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <p
            onClick={(e) => e.stopPropagation()}
            className="mt-3 text-xs text-zinc-400 max-w-2xl text-center line-clamp-2"
          >
            {activePreview.prompt}
          </p>
        </div>
      )}
    </div>
  );
}





