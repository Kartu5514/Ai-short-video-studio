/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import CreateVideoForm from "./components/CreateVideoForm";
import StoryboardWorkspace from "./components/StoryboardWorkspace";
import VideoPreviewPlayer from "./components/VideoPreviewPlayer";
import { Scene, ShortVideoProject, VoiceOverOption } from "./types";
import { VOICE_OPTIONS } from "./data";
import { Play, FileText, Video, Sparkles, AlertCircle, Info, HelpCircle } from "lucide-react";

export default function App() {
  const [project, setProject] = useState<ShortVideoProject | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOverOption>(VOICE_OPTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [loadingImageIndex, setLoadingImageIndex] = useState<number | null>(null);
  const [isPlayingGlobal, setIsPlayingGlobal] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"storyboard" | "player">("storyboard");

  // Handles generator pipeline of script & scenes
  const handleGenerateProject = async (formData: {
    topic: string;
    audience: string;
    tone: string;
    visualStyle: string;
    voiceId: string;
  }) => {
    setLoading(true);
    setNoticeMessage(null);
    setIsPlayingGlobal(false);
    
    // Track selected voiceover profile
    const matchedVoice = VOICE_OPTIONS.find((v) => v.id === formData.voiceId);
    if (matchedVoice) {
      setSelectedVoice(matchedVoice);
    }

    try {
      const response = await fetch("/api/generate-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: formData.topic,
          audience: formData.audience,
          tone: formData.tone,
          visualStyle: formData.visualStyle,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal menghubungi API Server.");
      }

      const rawData = await response.json();
      if (rawData.success && rawData.project) {
        const genProject: ShortVideoProject = rawData.project;
        
        // Trigger pre-generation of first image placeholder
        setProject(genProject);
        setActiveTab("storyboard");

        // Automatically load beautiful default preview visualizers for all 5 scenes
        // Wait, to keep performance optimized, we can iterate and fetch them asynchronously!
        triggerBatchImagePreviews(genProject.scenes, genProject.visualStyle);
      } else {
        throw new Error("Gagal memperoleh deskripsi naskah video dari AI.");
      }
    } catch (err: any) {
      console.error(err);
      setNoticeMessage(err.message || "Gagal membangun naskah cerdas AI.");
    } finally {
      setLoading(false);
    }
  };

  const triggerBatchImagePreviews = async (scenesList: Scene[], style: string) => {
    // Generate each scene's visual AI consecutively or in batch to populate beautifully
    for (let i = 0; i < scenesList.length; i++) {
      setLoadingImageIndex(i);
      try {
        const res = await fetch("/api/generate-scene-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: scenesList[i].imagePrompt }),
        });
        const imgData = await res.json();
        if (imgData.success && imgData.imageUrl) {
          setProject((prev) => {
            if (!prev) return null;
            const updatedScenes = [...prev.scenes];
            updatedScenes[i] = {
              ...updatedScenes[i],
              imageUrl: imgData.imageUrl,
            };
            return { ...prev, scenes: updatedScenes };
          });
        }
      } catch (err) {
        console.error("Gagal generate batch image ke-", i, err);
      }
    }
    setLoadingImageIndex(null);
  };

  // Regeneration handle for individual image
  const handleRegenerateSceneImage = async (sceneIdx: number, customPrompt: string) => {
    setLoadingImageIndex(sceneIdx);
    try {
      const res = await fetch("/api/generate-scene-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: customPrompt }),
      });
      const imgData = await res.json();
      if (imgData.success && imgData.imageUrl) {
        setProject((prev) => {
          if (!prev) return null;
          const updatedScenes = [...prev.scenes];
          updatedScenes[sceneIdx] = {
            ...updatedScenes[sceneIdx],
            imageUrl: imgData.imageUrl,
          };
          return { ...prev, scenes: updatedScenes };
        });
      } else {
        alert("Gagal memperbarui seni ilustrasi visual.");
      }
    } catch (err: any) {
      alert("Terjadi masalah saat request visualizer baru: " + err.message);
    } finally {
      setLoadingImageIndex(null);
    }
  };

  const handleUpdateSceneData = (sceneIdx: number, revisedScene: Scene) => {
    setProject((prev) => {
      if (!prev) return null;
      const updatedScenes = [...prev.scenes];
      updatedScenes[sceneIdx] = revisedScene;
      return { ...prev, scenes: updatedScenes };
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white font-sans antialiased">
      {/* Outer Glow Background */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-rose-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header Bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 sticky top-0 z-40 backdrop-blur" id="app-header">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-black text-sm">SV</span>
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white leading-tight flex items-center gap-1.5">
                AI Short Video Studio
                <span className="text-[9px] px-1.5 py-0.5 bg-indigo-500/15 text-indigo-400 rounded-full font-bold">
                  Pro v2.5
                </span>
              </h1>
              <p className="text-[10px] text-slate-400">Penyusun Klip Otomatis & Sulih Suara Alami</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              Terhubung ke Engine Gemini 3.5-flash
            </span>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </header>

      {/* Main Container Container */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="app-main">
        {/* Intro Banner */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 justify-between shadow-xl">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Saran & Pembuat Short Video AI Instan
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Ubah Ide Kasar Menjadi <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-emerald-300">Video Pendek Viral</span>
            </h2>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
              Mencari inspirasi membuat TikTok/Reels edukatif? Cukup masukkan topik Anda. Asisten AI kami akan menyusun <strong>Script Papan Cerita</strong>, mengatur durasi otomatis, menyisipkan <strong>sulih suara (Voiceover) natural</strong> dengan Web Speech API, dan melukis ilustrasi digital 9:16 kustom secara instan.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl space-y-2.5 max-w-xs shrink-0 w-full">
            <p className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              Mengapa Voiceover Kami Alami?
            </p>
            <p className="text-[11px] text-slate-400 leading-normal">
              Kami menggunakan profil pembicaraan tertata (Pitch &amp; Speed control) untuk menyulih aksen bahasa Indonesia yang fasih, lugas, dan berenergi layaknya kreator profesional asli.
            </p>
          </div>
        </section>

        {noticeMessage && (
          <div className="bg-rose-950/30 border border-rose-900/50 rounded-2xl p-4 text-xs text-rose-300 flex items-center gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold">Informasi Sistem</p>
              <p className="text-rose-400/90">{noticeMessage}</p>
            </div>
          </div>
        )}

        {/* Step 1: Input controls & voice options */}
        <section id="step-inputs">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-6 h-6 rounded-lg bg-indigo-650 flex items-center justify-center text-xs font-bold text-white">1</span>
            <h3 className="font-bold text-slate-200 text-lg">Konfigurasi Alur Video &amp; Karakter Suara</h3>
          </div>
          <CreateVideoForm onSubmit={handleGenerateProject} loading={loading} />
        </section>

        {/* Step 2: Storyboard & Player outputs */}
        {project && (
          <section className="space-y-6 pt-4" id="step-workspace">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-850 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-xs font-bold text-white">2</span>
                <h3 className="font-bold text-slate-200 text-lg">Hasil Studio Produksi Otomatis</h3>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab("storyboard")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-2 cursor-pointer ${
                    activeTab === "storyboard"
                      ? "bg-slate-800 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Naskah &amp; Storyboard ({project.scenes.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("player")}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-2 cursor-pointer ${
                    activeTab === "player"
                      ? "bg-slate-800 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-rose-400" />
                  <span>Simulator &amp; Voiceover Player</span>
                </button>
              </div>
            </div>

            {/* Displaying selected tab content */}
            {activeTab === "storyboard" ? (
              <div className="animate-fade-in">
                <StoryboardWorkspace
                  project={project}
                  onChangeScene={handleUpdateSceneData}
                  onRegenerateImage={handleRegenerateSceneImage}
                  loadingImageIndex={loadingImageIndex}
                />
              </div>
            ) : (
              <div className="animate-fade-in bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 lg:p-8">
                <VideoPreviewPlayer
                  scenes={project.scenes}
                  selectedVoice={selectedVoice}
                  isPlayingGlobal={isPlayingGlobal}
                  onTogglePlayGlobal={setIsPlayingGlobal}
                />
              </div>
            )}
          </section>
        )}

        {/* Helpful hints bottom bar */}
        <section className="bg-slate-900/40 rounded-2xl p-5 border border-slate-800/65" id="help-workspace">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-amber-500" />
            Panduan Mengoperasikan Platform
          </h4>
          <ul className="text-xs text-slate-400 space-y-2 list-disc pl-5 leading-normal">
            <li><strong>Ide Kreatif Instan</strong>: Gunakan saran 'Ide Cepat' di atas untuk memuat konsep instan tentang keuangan, teknologi, motivasi, dsb. Pas untuk Reels instan.</li>
            <li><strong>Natural Voiceover Audition</strong>: Sebelum membuat naskah harian, klik ikon mainan (Play) di sebelah kanan profil pengisi suara untuk mengaudisi nada bicaranya secara aman.</li>
            <li><strong>Modifikasi Naskah &amp; Gambar</strong>: Anda bebas menyunting naskah narasi di halaman Storyboard kapan saja. Bila Anda mengganti teks petunjuk visual, klik 'Ganti Visual AI' untuk memperbarui gambar representasinya.</li>
            <li><strong>Bermain Musik Musik</strong>: Putar simulator, pilihlah lagu instrumental yang pas, sesuaikan volume, dan dengarkan perpaduannya.</li>
          </ul>
        </section>
      </main>

      {/* Footer copyright */}
      <footer className="border-t border-slate-900 mt-16 py-8 text-center text-xs text-slate-500 max-w-7xl mx-auto px-4">
        <p>© 2026 AI Short Video Studio. Ditenagai sepenuhnya secara aman dengan Gemini 3.5 &amp; 2.5 Image models.</p>
        <p className="mt-1">Dibuat khusus untuk kenyamanan penyusunan presentasi video pendek interaktif.</p>
      </footer>
    </div>
  );
}
