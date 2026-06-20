import React, { useState } from "react";
import { Scene, ShortVideoProject } from "../types";
import { Edit2, Save, Image, RefreshCw, Clock, Music, Check, Sparkles, MessageSquare } from "lucide-react";

interface StoryboardWorkspaceProps {
  project: ShortVideoProject;
  onChangeScene: (sceneIndex: number, updatedScene: Scene) => void;
  onRegenerateImage: (sceneIndex: number, prompt: string) => Promise<void>;
  loadingImageIndex: number | null;
}

export default function StoryboardWorkspace({
  project,
  onChangeScene,
  onRegenerateImage,
  loadingImageIndex,
}: StoryboardWorkspaceProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editNarration, setEditNarration] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editDuration, setEditDuration] = useState(5);

  const startEditing = (idx: number, scene: Scene) => {
    setEditingIndex(idx);
    setEditNarration(scene.narrationText);
    setEditCaption(scene.captionText);
    setEditPrompt(scene.imagePrompt);
    setEditDuration(scene.durationSec);
  };

  const saveEditing = (idx: number, scene: Scene) => {
    onChangeScene(idx, {
      ...scene,
      narrationText: editNarration,
      captionText: editCaption,
      imagePrompt: editPrompt,
      durationSec: Number(editDuration) || 5,
    });
    setEditingIndex(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/15 px-2.5 py-1 rounded-full uppercase tracking-wider">
            AI Storyboard Workspace
          </span>
          <h2 className="text-xl font-bold text-slate-100 mt-2">
            Papan Cerita Video: <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-indigo-100">{project.title}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            {project.description}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {project.scenes.map((scene, idx) => {
          const isEditing = editingIndex === idx;
          const isGeneratingThisImage = loadingImageIndex === idx;

          return (
            <div
              key={scene.sceneNumber}
              className={`bg-slate-900 border ${
                isEditing ? "border-indigo-600 ring-1 ring-indigo-500/30" : "border-slate-800/80 hover:border-slate-800"
              } rounded-2xl p-5 transition flex flex-col lg:flex-row gap-6`}
            >
              {/* Image Preview Block on Left */}
              <div className="w-full lg:w-44 flex-shrink-0 flex flex-col justify-between items-center gap-3">
                <div className="relative w-full aspect-[9/16] lg:h-64 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col items-center justify-center text-center p-3 group">
                  {scene.imageUrl ? (
                    <>
                      <img
                        src={scene.imageUrl}
                        alt={`Visual Scene ${scene.sceneNumber}`}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25 opacity-0 group-hover:opacity-100 transition flex flex-col justify-end p-2 pb-3">
                        <p className="text-[10px] text-slate-300 line-clamp-2 italic leading-snug">
                          "{scene.imagePrompt}"
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2 p-2">
                      <Image className="w-10 h-10 text-slate-600 mx-auto stroke-[1.5]" />
                      <p className="text-[11px] text-slate-500 font-medium">
                        Visual Generator Tersedia
                      </p>
                    </div>
                  )}

                  {isGeneratingThisImage && (
                    <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center gap-3 p-3">
                      <div className="relative w-10 h-10">
                        <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20"></div>
                        <div className="absolute inset-0 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin"></div>
                      </div>
                      <p className="text-[10px] font-medium text-indigo-300 text-center animate-pulse">
                        Seni Digital AI Sedang Dibuat...
                      </p>
                    </div>
                  )}
                  
                  {/* Scene badge overlay */}
                  <div className="absolute top-2 left-2 bg-slate-900/90 text-[10px] font-bold text-indigo-300 px-2 py-0.5 rounded-full border border-slate-800">
                    Scene {scene.sceneNumber} / 5
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingThisImage}
                  onClick={() => onRegenerateImage(idx, isEditing ? editPrompt : scene.imagePrompt)}
                  className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-98 ${
                    isGeneratingThisImage
                      ? "bg-slate-950 text-slate-600 border border-slate-900"
                      : "bg-indigo-650/10 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-850"
                  }`}
                  title="Klik untuk membuat ilustrasi visual menggunakan AI Imagen"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingThisImage ? "animate-spin" : ""}`} />
                  <span>{scene.imageUrl ? "Ganti Visual AI" : "Buat Visual AI"}</span>
                </button>
              </div>

              {/* Text / Script Editor Block on Right */}
              <div className="flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  {/* Top bar details */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-850 pb-2">
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        Duration:{" "}
                        {isEditing ? (
                          <input
                            type="number"
                            min={2}
                            max={15}
                            value={editDuration}
                            onChange={(e) => setEditDuration(Number(e.target.value))}
                            className="bg-slate-950 text-indigo-400 font-bold w-12 text-center rounded border border-slate-850 focus:outline-none"
                          />
                        ) : (
                          <strong className="text-slate-300">{scene.durationSec}s</strong>
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <Music className="w-3.5 h-3.5 text-pink-400" />
                        Music: <strong className="text-slate-300 italic">{scene.musicMood}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => saveEditing(idx, scene)}
                          className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Simpan</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditing(idx, scene)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Teks</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Input Fields */}
                  <div className="space-y-3 pt-1">
                    {/* Narration Script */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                        🎙️ Naskah Sulih Suara (Narration Script)
                      </span>
                      {isEditing ? (
                        <textarea
                          value={editNarration}
                          onChange={(e) => setEditNarration(e.target.value)}
                          rows={2}
                          className="w-full bg-slate-950 text-slate-100 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs focus:outline-none resize-none leading-relaxed"
                        />
                      ) : (
                        <p className="text-xs text-slate-200 bg-slate-950/60 p-3.5 rounded-xl leading-relaxed border border-slate-950/20 italic">
                          "{scene.narrationText}"
                        </p>
                      )}
                    </div>

                    {/* Subtitle / Caption */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                        📺 Teks Overlay / Subtitle Pendek
                      </span>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          className="w-full bg-slate-950 text-slate-100 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs focus:outline-none"
                        />
                      ) : (
                        <div className="inline-block bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg">
                          <span className="font-bold text-xs uppercase tracking-wider text-amber-400">
                            {scene.captionText}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Image Prompt editor */}
                    {isEditing && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                          🎨 Visual Artist Guide Prompt (English)
                        </span>
                        <textarea
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          rows={2}
                          className="w-full bg-slate-950 text-slate-300 border border-slate-800 focus:border-indigo-500 rounded-lg px-3 py-2 text-[11px] focus:outline-none resize-none"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 bg-slate-950/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-800/10">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>
                    Tips: Klik "Ganti Visual AI" setelah mengedit naskah untuk menghasilkan gambar kustom yang disinkronisasi ulang!
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
