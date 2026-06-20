import React, { useState, useEffect, useRef } from "react";
import { Scene, VoiceOverOption } from "../types";
import { MUSIC_STREAMS } from "../data";
import { Play, Pause, RotateCcw, Volume2, Music, Sparkles, Download, Layers, Square, Film, Cpu } from "lucide-react";

interface VideoPreviewPlayerProps {
  scenes: Scene[];
  selectedVoice: VoiceOverOption;
  isPlayingGlobal: boolean;
  onTogglePlayGlobal: (playing: boolean) => void;
}

export default function VideoPreviewPlayer({
  scenes,
  selectedVoice,
  isPlayingGlobal,
  onTogglePlayGlobal,
}: VideoPreviewPlayerProps) {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0); // 0 to 100 percentage of current scene
  const [selectedMusicId, setSelectedMusicId] = useState("m3");
  const [musicVolume, setMusicVolume] = useState(0.2); // 0 to 1
  const [voiceVolume, setVoiceVolume] = useState(0.85); // 0 to 1
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [synthesizerTick, setSynthesizerTick] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const sceneDurationMs = (scenes[currentSceneIdx]?.durationSec || 5) * 1000;
  const audioContextRef = useRef<AudioContext | null>(null);
  const biquadFilterRef = useRef<BiquadFilterNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscillatorNodeRef = useRef<OscillatorNode | null>(null);

  // Web Speech synthesis instance tracker
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Background audio synthesizer generator (Web Audio API)
  const startBackgroundSynthesizer = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      // Cleanup old oscillator
      if (oscillatorNodeRef.current) {
        oscillatorNodeRef.current.stop();
        oscillatorNodeRef.current.disconnect();
      }

      const musicPreset = MUSIC_STREAMS.find((m) => m.id === selectedMusicId) || MUSIC_STREAMS[2];
      const freqMultiplier = musicPreset.freqMultiplier;

      // Create synthetic relaxing ambient chords
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sine";
      // Change frequencies dynamically based on music select
      osc.frequency.setValueAtTime(120 * freqMultiplier, ctx.currentTime);
      
      // Slow frequency modulation to simulate nice background chill synth
      osc.frequency.linearRampToValueAtTime(140 * freqMultiplier, ctx.currentTime + 4);
      osc.frequency.linearRampToValueAtTime(110 * freqMultiplier, ctx.currentTime + 8);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);

      gain.gain.setValueAtTime(musicVolume * 0.15, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();

      oscillatorNodeRef.current = osc;
      gainNodeRef.current = gain;
      biquadFilterRef.current = filter;
    } catch (e) {
      console.warn("Web Audio synthesizer not fully ready on this browser tab interaction", e);
    }
  };

  const stopBackgroundSynthesizer = () => {
    try {
      if (oscillatorNodeRef.current) {
        oscillatorNodeRef.current.stop();
        oscillatorNodeRef.current.disconnect();
        oscillatorNodeRef.current = null;
      }
    } catch (e) {}
  };

  // Speaks current scene narration dynamically with Natural Voiceover parameters
  const speakCurrentSceneNarration = () => {
    if (!("speechSynthesis" in window)) return;
    
    window.speechSynthesis.cancel(); // Stop any pending speech

    const currentScene = scenes[currentSceneIdx];
    if (!currentScene) return;

    const utterance = new SpeechSynthesisUtterance(currentScene.narrationText);
    utterance.lang = selectedVoice.langCode;
    utterance.pitch = selectedVoice.pitch;
    utterance.rate = selectedVoice.rate;
    utterance.volume = voiceVolume;

    // Load available SpeechVoices to pick Indonesian/Male/Female mapping if matches pattern
    const voices = window.speechSynthesis.getVoices();
    const targetLang = selectedVoice.langCode;
    const targetGender = selectedVoice.gender;

    let matchedVoice = voices.find(v => v.lang.includes(targetLang));
    if (!matchedVoice) {
      matchedVoice = voices.find(v => v.lang.startsWith("id") || v.lang.startsWith("ms"));
    }
    
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onboundary = (event) => {
      // Create visual pulsing synchronized sound feedback
      setSynthesizerTick((p) => p + 1);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Monitor music volume updates on existing context node
  useEffect(() => {
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(musicVolume * 0.15, audioContextRef.current.currentTime);
    }
  }, [musicVolume]);

  // Restart generator tone when template track changes
  useEffect(() => {
    if (isPlayingGlobal) {
      startBackgroundSynthesizer();
    }
  }, [selectedMusicId]);

  // Main active interval player engine
  useEffect(() => {
    if (isPlayingGlobal) {
      // Start or preserve playback
      speakCurrentSceneNarration();
      startBackgroundSynthesizer();
      startTimeRef.current = Date.now();

      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const percent = Math.min((elapsed / sceneDurationMs) * 100, 100);
        setSceneProgress(percent);

        if (percent >= 100) {
          // Transition to next scene automatically or loop
          clearInterval(timerRef.current!);
          if (currentSceneIdx < scenes.length - 1) {
            setCurrentSceneIdx((prev) => prev + 1);
            setSceneProgress(0);
          } else {
            // Loop back to start
            setCurrentSceneIdx(0);
            setSceneProgress(0);
          }
        }
      }, 50);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      stopBackgroundSynthesizer();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      stopBackgroundSynthesizer();
    };
  }, [isPlayingGlobal, currentSceneIdx, scenes]);

  const handleTogglePlay = () => {
    onTogglePlayGlobal(!isPlayingGlobal);
  };

  const handleReset = () => {
    setCurrentSceneIdx(0);
    setSceneProgress(0);
    onTogglePlayGlobal(false);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    stopBackgroundSynthesizer();
  };

  const selectScene = (idx: number) => {
    setCurrentSceneIdx(idx);
    setSceneProgress(0);
    if (isPlayingGlobal) {
      speakCurrentSceneNarration();
    }
  };

  const handleUnlockSimulatorExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsExporting(false);
            alert(`🎉 Video '${scenes[0]?.captionText || "Shorts"}' berhasil dirangkai & siap dipublikasikan ke TikTok/Reels! Format ekspor 9:16 Full HD.`);
          }, 400);
          return 100;
        }
        return p + 8;
      });
    }, 150);
  };

  const currentScene = scenes[currentSceneIdx] || scenes[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* 9:16 Kinetic Video Simulator View (Lefty) */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="relative w-full max-w-[290px] aspect-[9/16] rounded-[2.5rem] p-3.5 bg-slate-950 border-[6px] border-slate-800 shadow-2xl overflow-hidden group">
          
          {/* Camera Notch simulation */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-30 flex items-center justify-center">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
          </div>

          <div className="relative w-full h-full rounded-[2rem] overflow-hidden bg-slate-900 border border-slate-900 flex flex-col justify-between">
            {/* Visual Screen Canvas Frame */}
            {currentScene?.imageUrl ? (
              <img
                src={currentScene.imageUrl}
                alt="Active Render"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[6000ms] ease-out"
                style={{ transform: isPlayingGlobal ? 'scale(1.12)' : 'scale(1.0)' }}
              />
            ) : (
              <div className="absolute inset-0 bg-slate-930 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                <Film className="w-12 h-12 text-indigo-500/30 mb-2 stroke-[1]" />
                <span className="text-[11px] font-medium max-w-[160px]">
                  Renders kosong. Klik tombol 'Buat Visual AI' di bawah storyboard.
                </span>
              </div>
            )}

            {/* Video Overlays */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85 pointer-events-none" />

            {/* Top Scene Tracker */}
            <div className="relative z-10 p-4 pt-6 flex items-center justify-between text-white">
              <span className="bg-rose-600 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase flex items-center gap-1">
                <span className="w-1 h-1 bg-white rounded-full animate-ping"></span>
                PREVIEW
              </span>
              <span className="text-[10px] font-bold text-slate-300 bg-black/60 px-2 py-0.5 rounded-md backdrop-blur">
                Scene {currentSceneIdx + 1} / {scenes.length}
              </span>
            </div>

            {/* Dynamic Kinetic Subtitle & Captions Container */}
            <div className="relative z-10 p-4 pb-8 space-y-4 text-center">
              {/* Dynamic Overlay Subtitle (Main Edit Feature) */}
              <div className="animate-bounce" key={currentSceneIdx}>
                <span className="inline-block bg-amber-400 text-black text-[13px] md:text-sm font-extrabold uppercase px-3 py-1.5 rounded-md shadow-lg shadow-black/80 tracking-wide border-2 border-black transform -rotate-1 text-stroke">
                  {currentScene?.captionText || "AI SHORT VIDEO STUDIO"}
                </span>
              </div>

              {/* Narrator waveform feedback bar */}
              <div className="flex justify-center items-center gap-1.5 h-6">
                {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((val, i) => {
                  const speakerWaveHeight = isPlayingGlobal ? Math.max(4, (val * (synthesizerTick % 6 || 2))) : 4;
                  return (
                    <div
                      key={i}
                      className="w-1 bg-indigo-400 rounded-full transition-all duration-150"
                      style={{ height: `${speakerWaveHeight}px` }}
                    />
                  );
                })}
              </div>

              {/* Bottom Project Meta tags */}
              <div className="text-left space-y-1">
                <span className="text-[10px] font-bold text-indigo-300">
                  @{selectedVoice.name.split(" ")[0]} Voiceover
                </span>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-snug">
                  {currentScene?.narrationText}
                </p>
              </div>
            </div>

            {/* Horizontal Timeline Bar on Bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-850 z-20">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 transition-all duration-75"
                style={{ width: `${sceneProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Playback Fast Buttons */}
        <div className="flex items-center gap-3 mt-4">
          <button
            type="button"
            onClick={handleReset}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer active:scale-95"
            title="Ulangi dari awal"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition cursor-pointer active:scale-95 shadow-md ${
              isPlayingGlobal
                ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {isPlayingGlobal ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause Simulasian</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Play & Baca Suara</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor & Configuration Center (Righty) */}
      <div className="lg:col-span-7 space-y-6">
        {/* Editor Auto-features banner */}
        <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-200">Fitur Edit Otomatis Terintegrasi (Auto-Cut & Synced VFX)</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Platform AI Short Video Studio telah memprogram naskah Anda agar pas dengan jeda napas pengisi suara secara otomatis. Kecepatan baca (<strong className="text-indigo-400">{selectedVoice.rate}x</strong>) dan durasi visual ({scenes.reduce((acc, s) => acc + s.durationSec, 0)} detik total) sinkron 100% tanpa perlu melakukan pemotongan manual.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded">⚡ Auto-Subtitles On-The-Fly</span>
            <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded">🔊 Smart Ducking (Suara Musik Melemah Saat Bicara)</span>
            <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded">📐 Aspect Ratio Lock 9:16 (Vertikal)</span>
          </div>
        </div>

        {/* Music Backing selector */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Soundtrack Latar Belakang (AI Chill Synth)
              </h4>
            </div>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-medium">Synth Seeding</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {MUSIC_STREAMS.map((music) => {
              const isSelected = selectedMusicId === music.id;
              return (
                <button
                  key={music.id}
                  type="button"
                  onClick={() => setSelectedMusicId(music.id)}
                  className={`p-2.5 text-left rounded-xl border text-xs flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? "bg-slate-850 border-emerald-500 text-emerald-300"
                      : "bg-slate-950 border-slate-900 hover:border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="truncate pr-2">
                    <p className="font-semibold truncate">{music.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{music.style}</p>
                  </div>
                  <span className="text-sm">{music.emoji}</span>
                </button>
              );
            })}
          </div>

          {/* Volume bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Volume Musik Latar</span>
                <span className="font-bold text-slate-300">{Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.05"
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
                className="w-full accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Volume Sulih Suara</span>
                <span className="font-bold text-slate-300">{Math.round(voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={voiceVolume}
                onChange={(e) => setVoiceVolume(Number(e.target.value))}
                className="w-full accent-indigo-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Scene navigation selector timeline */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Lompat Navigasi Alur Scene ({scenes.length} Scenes)
          </h4>
          <div className="flex items-center gap-1 bg-slate-950 p-2 rounded-xl border border-slate-850 overflow-x-auto">
            {scenes.map((scene, idx) => {
              const isSelected = currentSceneIdx === idx;
              return (
                <button
                  key={scene.sceneNumber}
                  type="button"
                  onClick={() => selectScene(idx)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition flex-shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-slate-600"}`}></span>
                  <span>Scene {scene.sceneNumber}</span>
                  <span className="text-[10px] opacity-75">({scene.durationSec}s)</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Build & Export compilation trigger */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2 justify-center md:justify-start">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Rangkaian Ekspor Siap
            </h4>
            <p className="text-xs text-slate-400 max-w-sm">
              Gabungkan naskah soundover, background ambient tracks, sub-caption vfx dan render gambar menjadi file klip tunggal MP4 berkualitas tinggi.
            </p>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleUnlockSimulatorExport}
            className={`w-full md:w-auto px-6 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shrink-0 cursor-pointer active:scale-95 ${
              isExporting
                ? "bg-indigo-950 text-indigo-400 border border-indigo-900/40"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? `Penyatuan Render Video (${exportProgress}%)` : "Ekspor Video Pendek (9:16)"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
