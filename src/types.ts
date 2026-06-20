export interface Scene {
  sceneNumber: number;
  narrationText: string;
  captionText: string;
  imagePrompt: string;
  durationSec: number;
  musicMood: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
}

export interface ShortVideoProject {
  title: string;
  description: string;
  targetAudience: string;
  overallTone: string;
  visualStyle: string;
  scenes: Scene[];
}

export interface VoiceOverOption {
  id: string;
  name: string;
  gender: "Laki-laki" | "Perempuan" | "Netral";
  langCode: string;
  pitch: number;
  rate: number;
  description: string;
  voiceName?: string; // Standard Web Speech voice matching string pattern
}

export interface RecommendedTemplate {
  title: string;
  topic: string;
  audience: string;
  tone: string;
  visualStyle: string;
  icon: string;
}
