import { VoiceOverOption, RecommendedTemplate } from "./types";

export const VOICE_OPTIONS: VoiceOverOption[] = [
  {
    id: "v1",
    name: "Rian (Pemuda Influencer)",
    gender: "Laki-laki",
    langCode: "id-ID",
    pitch: 1.05,
    rate: 1.15,
    description: "Cepat, bersemangat, dan penuh energi sosial media. Sangat pas untuk video edukasi milenial & gen-z.",
    voiceName: "Google id-ID"
  },
  {
    id: "v2",
    name: "Indah (Narator Bersahabat)",
    gender: "Perempuan",
    langCode: "id-ID",
    pitch: 1.0,
    rate: 1.1,
    description: "Hangat, bersahabat, ramah, dan artikulatif. Cocok untuk tips harian, kuliner, dan kecantikan.",
    voiceName: "Indonesian Female"
  },
  {
    id: "v3",
    name: "Budi (Wibawa & Inspiratif)",
    gender: "Laki-laki",
    langCode: "id-ID",
    pitch: 0.9,
    rate: 1.0,
    description: "Berat, mantap, tenang, dan berwibawa. Sempurna untuk ulasan teknologi, fakta sejarah & motivasi premium.",
    voiceName: "Indonesian Male"
  },
  {
    id: "v4",
    name: "Kartika (Pendidik Profesional)",
    gender: "Perempuan",
    langCode: "id-ID",
    pitch: 1.0,
    rate: 1.05,
    description: "Tenang, teratur, informatif. Ideal untuk video rangkuman berita, sains, keuangan, dan tutorial formal.",
    voiceName: "Google Bahasa Indonesia"
  },
  {
    id: "v5",
    name: "Amelia (Kasual Daily Vlog)",
    gender: "Perempuan",
    langCode: "id-ID",
    pitch: 1.1,
    rate: 1.15,
    description: "Santai, kasual, sedikit manja, bergaya vlogger harian yang sedang bercerita mengalir.",
    voiceName: "id-ID"
  }
];

export const SUGGESTED_TEMPLATES: RecommendedTemplate[] = [
  {
    title: "Edukasi Finansial Kilat",
    topic: "3 Kebiasaan kecil yang bikin boncos bulanan tanpa kita sadari",
    audience: "Anak muda berumur 18-30 tahun yang ingin hemat uang jajan",
    tone: "Edukasi santai, kritis tapi solutif",
    visualStyle: "Futuristic vibrant neon illustrations",
    icon: "Coins"
  },
  {
    title: "Review Gadget & Tech",
    topic: "Mengapa HP murah sekarang sudah hampir setara HP flagship?",
    audience: "Penggemar teknologi dan pencari gadget budget hemat",
    tone: "Teknis simpel, objektif, penuh antusiasme",
    visualStyle: "Sleek modern photorealistic 3D render with dramatic lighting",
    icon: "Smartphone"
  },
  {
    title: "Kata Motivasi Pengubah Hari",
    topic: "Satu menit yang menyadarkanmu bahwa kegagalan hanyalah jeda istirahat",
    audience: "Siapa saja yang sedang merasa lelah atau gagal dalam karir/studi",
    tone: "Sinematik dalam, damai, hangat, menyentuh hati",
    visualStyle: "Dreamy cinematic cinematic, gorgeous watercolor painting",
    icon: "Compass"
  },
  {
    title: "Tips Produktivitas Rahasia",
    topic: "Teknik membagi fokus 25:5 (Pomodoro) tapi versi antimainstream",
    audience: "Pelajar atau pekerja Work From Home yang gampang terdistraksi",
    tone: "Inspiratif, praktis, menghentak dan tegas",
    visualStyle: "Minimalist flat vector design, high contrast graphic style",
    icon: "Zap"
  },
  {
    title: "Fakta Dunia Menakjubkan",
    topic: "Mengapa laut dalam menyimpan misteri lebih misterius dibanding luar angkasa?",
    audience: "Pecinta misteri konspirasi sains dan petualangan",
    tone: "Misterius, menegangkan, dramatis penuh penekanan",
    visualStyle: "Dark visual mood with photorealistic bioluminescent details",
    icon: "Sparkles"
  }
];

export const MUSIC_STREAMS = [
  { id: "m1", name: "Upbeat Pop Synth", style: "Vibrant & Energetic Beat", freqMultiplier: 1.5, emoji: "⚡" },
  { id: "m2", name: "Cinematic Piano Ambient", style: "Peaceful & Heartwarming", freqMultiplier: 0.8, emoji: "🎹" },
  { id: "m3", name: "Sleek Lofi Chillhop", style: "Casual Daily Flow", freqMultiplier: 1.0, emoji: "☕" },
  { id: "m4", name: "Suspense Dark Tech", style: "Intriguing Science Fact", freqMultiplier: 1.2, emoji: "🌌" }
];
