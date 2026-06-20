import React, { useState } from "react";
import { SUGGESTED_TEMPLATES, VOICE_OPTIONS } from "../data";
import { VoiceOverOption, RecommendedTemplate } from "../types";
import { Sparkles, Play, Volume2, Coins, Smartphone, Compass, Zap, HelpCircle } from "lucide-react";

interface CreateVideoFormProps {
  onSubmit: (formData: {
    topic: string;
    audience: string;
    tone: string;
    visualStyle: string;
    voiceId: string;
  }) => void;
  loading: boolean;
}

const ICON_MAP: Record<string, any> = {
  Coins: Coins,
  Smartphone: Smartphone,
  Compass: Compass,
  Zap: Zap,
  Sparkles: Sparkles
};

export default function CreateVideoForm({ onSubmit, loading }: CreateVideoFormProps) {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("Inspiratif & Semangat");
  const [visualStyle, setVisualStyle] = useState("Modern 3D digital illustration");
  const [selectedVoiceId, setSelectedVoiceId] = useState("v1");
  const [playingPreviewId, setPlayingPreviewId] = useState<string | null>(null);

  const applyTemplate = (tpl: RecommendedTemplate) => {
    setTopic(tpl.topic);
    setAudience(tpl.audience);
    setTone(tpl.tone);
    setVisualStyle(tpl.visualStyle);
  };

  const playVoicePreview = (e: React.MouseEvent, voice: VoiceOverOption) => {
    e.stopPropagation();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setPlayingPreviewId(voice.id);

      const utterance = new SpeechSynthesisUtterance();
      utterance.text = `Halo! Saya ${voice.name.split(" ")[0]}. Saya siap mengisi sulih suara natural untuk video pendek Anda.`;
      utterance.lang = voice.langCode;
      utterance.pitch = voice.pitch;
      utterance.rate = voice.rate;

      // Find suitable Indonesian/English voice if possible
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => 
        v.lang.includes("id") || v.name.toLowerCase().includes("indonesia")
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        setPlayingPreviewId(null);
      };

      utterance.onerror = () => {
        setPlayingPreviewId(null);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      alert("Speech Synthesis tidak didukung di browser ini.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onSubmit({
      topic,
      audience,
      tone,
      visualStyle,
      voiceId: selectedVoiceId
    });
  };

  const visualStylePresets = [
    "Modern 3D digital illustration",
    "Cinematic photograph with warm sunbeams",
    "Futuristic cyberpunk concept art",
    "Vibrant high-contrast flat designs",
    "Classic expressive watercolor painting",
    "Dramatic dark photography with bioluminescent neon"
  ];

  const currentVoice = VOICE_OPTIONS.find(v => v.id === selectedVoiceId);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8 shadow-2xl space-y-8">
      {/* Templates Presets */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          Pilih Ide Cepat (Template Sukses)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {SUGGESTED_TEMPLATES.map((tpl) => {
            const IconComponent = ICON_MAP[tpl.icon] || Sparkles;
            return (
              <button
                key={tpl.title}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="p-3 text-left bg-slate-800/40 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl transition duration-250 cursor-pointer flex flex-col justify-between group active:scale-[0.98]"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition">
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-slate-300 truncate w-24">
                    {tpl.title}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  "{tpl.topic}"
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-800" />

      {/* Inputs Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Topic Details */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                Ide / Topik Utama Video <span className="text-indigo-400 font-bold">*</span>
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Misal: Cara menghentikan kebiasaan menunda-nunda dengan teknik microsteps..."
                rows={3}
                required
                className="w-full bg-slate-950 text-slate-100 placeholder-slate-650 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition resize-none leading-relaxed"
              />
              <p className="text-xs text-slate-500 mt-1">
                Tulis topik, ide, atau kutipan. AI akan mengubahnya menjadi naskah video pendek terstruktur (5 scene).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                  Target Audiens
                </label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="Misal: Mahasiswa akhir, Pencari kerja..."
                  className="w-full bg-slate-950 text-slate-200 placeholder-slate-700 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                  Nada Bicara (Tone)
                </label>
                <input
                  type="text"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  placeholder="Misal: Semangat, Edukatif, Misterius..."
                  className="w-full bg-slate-950 text-slate-200 placeholder-slate-700 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Gaya Visual Visualizer
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {visualStylePresets.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setVisualStyle(style)}
                    className={`py-2 px-3 text-xs border rounded-xl font-medium text-left transition leading-tight cursor-pointer ${
                      visualStyle === style
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {style.split(" with")[0].split(" digital")[0]}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
                placeholder="Atau tulis gaya visual kustom Anda..."
                className="w-full bg-slate-950 text-slate-200 placeholder-slate-700 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs focus:outline-none mt-2 transition"
              />
            </div>
          </div>

          {/* Voiceover Audition Workspace */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-slate-300">
                  Pilihan Pengisi Suara (Voiceover Natural)
                </label>
                <div className="flex items-center gap-1 text-[11px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                  <Volume2 className="w-3 h-3" />
                  Natural TTS
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                {VOICE_OPTIONS.map((voice) => {
                  const isSelected = selectedVoiceId === voice.id;
                  const isTesting = playingPreviewId === voice.id;
                  return (
                    <div
                      key={voice.id}
                      onClick={() => setSelectedVoiceId(voice.id)}
                      className={`p-3 rounded-xl border transition duration-200 cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? "bg-slate-850 border-slate-700 ring-1 ring-indigo-500/30"
                          : "bg-slate-950 border-slate-900 hover:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold ${isSelected ? "text-indigo-400" : "text-slate-200"}`}>
                            {voice.name}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400">
                            {voice.gender}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">
                          {voice.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => playVoicePreview(e, voice)}
                        className={`p-2 rounded-lg cursor-pointer transition ${
                          isTesting
                            ? "bg-green-500/20 text-green-400 animate-pulse"
                            : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-100"
                        }`}
                        title="Tes Audisi Suara"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {currentVoice && (
              <div className="p-3 bg-indigo-950/20 border border-indigo-900/40 rounded-xl text-xs space-y-1">
                <p className="text-slate-300 font-medium">
                  🎙️ Karakter Suara Aktif: {currentVoice.name}
                </p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Narrator ini akan membaca skrip dengan tingkat kecepatan <strong className="text-indigo-400">{currentVoice.rate}x</strong> dan tinggi suara <strong className="text-indigo-400">{currentVoice.pitch}</strong> agar terdengar sangat luwes seperti pembicara profesional asli.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Submit workspace */}
        <div className="pt-4 flex items-center justify-end">
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className={`w-full md:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2.5 shadow-lg shadow-indigo-900/20 active:scale-98 cursor-pointer ${
              loading || !topic.trim()
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Menyusun AI Storyboard & Voiceover...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Buat Video Otomatis dari AI</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
