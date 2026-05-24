"use client";

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Bookmark, 
  Trash2, 
  Instagram, 
  Play, 
  Smartphone, 
  Calendar, 
  Users, 
  TrendingUp, 
  Megaphone, 
  DollarSign, 
  Lightbulb,
  Undo2,
  Share2,
  Layers,
  Award,
  BookOpen,
  Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Types for the responses
interface CampaignIdea {
  id: number;
  title: string;
  concept: string;
  visual: string;
  textOnScreen: string;
  slangReason: string;
}

interface CampaignCaption {
  id: number;
  approach: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
}

interface GenerationResponse {
  ideas: CampaignIdea[];
  captions: CampaignCaption[];
}

interface SavedContent {
  id: string;
  title: string;
  activity: string;
  organization: string;
  caption: CampaignCaption;
  scheduledDate: string;
  scheduledTime: string;
}

// Slang loaders quotes for pure university realism
const CAMPUS_QUOTES = [
  "Sedang mencairkan es batu di hati dosen pembimbing...",
  "Menyusun taktik agar mahasiswa ga scrol-bypass postingan proker...",
  "Menakar dosis slang biar ga cringe di mata staf ahli magang...",
  "Mengamankan server siakad agar KRS ga bentrok...",
  "Mendesain proposal danus biar di-approve sama Dekanat...",
  "Menerawang algoritma fyp TikTok mahasiswa pengabdi nugas malam..."
];

// Presets for super slick student utility
const PRESET_TOPICS = [
  {
    id: "danus-risol",
    title: "Danus Risol Mayo Krispi 🥑",
    organization: "HIMA / Divisi Danus",
    activity: "Danus (Pendanaan)",
    tone: "Humoris",
    audience: "Maba & Sobat Kuliah",
    platform: "TikTok/Reels",
    description: "Jualan risol mayo lumer isi telur krispi buat modal dana usaha divisi dekorasi dan perlengkapan Seminar Nasional. Open pre-order (PO) cod di area fakultas teknik dan sastra.",
  },
  {
    id: "oprec-bem",
    title: "Open Recruitment Staf BEM 📢",
    organization: "BEM (Executive Board)",
    activity: "Open Recruitment",
    tone: "Inspiratif",
    audience: "Mahasiswa Baru (MABA)",
    platform: "Instagram Feed",
    description: "Pendaftaran staf magang BEM Universitas gelombang 1 dibuka. Butuh anak-anak ambis dan mau belajar berorganisasi di divisi humas, kastrat, dan media desain kreatif.",
  },
  {
    id: "hacks-dosbing",
    title: "Hacks Chat Dosen Killer 🎓",
    organization: "Mahasiswa Umum",
    activity: "Tips & Trik Kampus",
    tone: "Gaul & Santai",
    audience: "Semester Tua",
    platform: "Carousel / Sliders",
    description: "Tips dan format chat WA yang sopan dan auto-dibalas sama dosen pembimbing killer yang sibuk luar biasa biar cepet dapet jadwal bimbingan skripsi / sempro.",
  },
  {
    id: "meme-siakad",
    title: "Meme Rebutan KRS Jam Malam 🎭",
    organization: "UKM Jurnalistik & Humas",
    activity: "Meme & Humas Kampus",
    tone: "FOMO / Mendesak",
    audience: "Semua Mahasiswa",
    platform: "TikTok/Reels",
    description: "Komedi sindiran mahasiswa begadang rebutan kelas server crash pas pengisian IRS/KRS jam 12 malem berasa lagi war tiket konser Coldplay.",
  }
];

export default function KampusKreatifPage() {
  // Input form state
  const [organization, setOrganization] = useState("BEM (Executive Board)");
  const [activity, setActivity] = useState("Publikasi Event");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("Gaul & Santai");
  const [audience, setAudience] = useState("Semua Mahasiswa");
  const [platform, setPlatform] = useState("Instagram Feed");

  // Output workspace states
  const [isLoading, setIsLoading] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"caption" | "ideas">("caption");
  const [result, setResult] = useState<GenerationResponse | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Phone Mockup States
  const [mockPlatform, setMockPlatform] = useState<"instagram" | "tiktok">("instagram");
  const [selectedCaption, setSelectedCaption] = useState<CampaignCaption | null>(null);

  // Saved / Content board calendar state (Local storage)
  const [savedDrafts, setSavedDrafts] = useState<SavedContent[]>([]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("18:00");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Manage fun typing quotes during loading
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setQuoteIdx((prev) => (prev + 1) % CAMPUS_QUOTES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Load saved drafts on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem("kampuskreatif_drafts");
        if (stored) {
          setSavedDrafts(JSON.parse(stored));
        }
      } catch (e) {
        console.error(e);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleApplyPreset = (preset: typeof PRESET_TOPICS[0]) => {
    setOrganization(preset.organization);
    setActivity(preset.activity);
    setTone(preset.tone);
    setAudience(preset.audience);
    setPlatform(preset.platform);
    setTopic(preset.description);
    
    // Smooth scroll to form area
    const formElement = document.getElementById("form-section");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setFeedback("Silakan masukkan deskripsi topik atau nama proker kamu terlebih dahulu!");
      return;
    }

    setFeedback(null);
    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organization,
          activity,
          topic,
          tone,
          audience,
          platform,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal memperoleh respon dari Gemini API.");
      }

      const data: GenerationResponse = await res.json();
      setResult(data);
      if (data.captions && data.captions.length > 0) {
        setSelectedCaption(data.captions[0]);
      }
    } catch (err: any) {
      setFeedback(err?.message || "Oops! Koneksi ke otak KampusKreatif AI bermasalah. Coba sesaat lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    // Visual alerts using inline states to avoid interrupting block window alert
    const originalText = feedback;
    setFeedback(`Tersalin! ${label} berhasil disalin ke clipboard 📋`);
    setTimeout(() => {
      setFeedback(null);
    }, 2500);
  };

  const handleSaveDraft = (caption: CampaignCaption) => {
    const today = new Date().toISOString().split('T')[0];
    const newDraft: SavedContent = {
      id: "draft_" + Date.now(),
      title: topic.length > 30 ? topic.substring(0, 30) + "..." : topic,
      activity,
      organization,
      caption,
      scheduledDate: scheduleDate || today,
      scheduledTime: scheduleTime || "19:00",
    };

    const updated = [newDraft, ...savedDrafts];
    setSavedDrafts(updated);
    try {
      localStorage.setItem("kampuskreatif_drafts", JSON.stringify(updated));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteDraft = (id: string) => {
    const updated = savedDrafts.filter(d => d.id !== id);
    setSavedDrafts(updated);
    try {
      localStorage.setItem("kampuskreatif_drafts", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Helper formats caption block to literal readable text matching user requirements
  const formatCaptionForCopy = (cap: CampaignCaption) => {
    return [
      `Opsi ${cap.id}: [Gaya ${cap.approach}]`,
      `Hook: ${cap.hook}`,
      `Body: ${cap.body}`,
      `Call to Action (CTA): ${cap.cta}`,
      `Hashtags: ${cap.hashtags.join(" ")}`
    ].join("\n\n");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 font-sans pb-16">
      
      {/* Dynamic Notifications Banner */}
      {feedback && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-indigo-500/30 text-white text-xs md:text-sm px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 max-w-[90%] backdrop-blur-md">
          <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
          <p>{feedback}</p>
        </div>
      )}

      {/* Hero Banner Section */}
      <header className="relative py-12 px-4 max-w-7xl mx-auto overflow-hidden text-center">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full font-medium text-xs mb-3 shadow-sm select-none">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Asisten Strategis Mahasiswa Tingkat Ahli</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent pb-1">
            KampusKreatif AI 🚀
          </h1>
          <p className="mt-3 text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Brainstorming ide konten viral dan tulis copywriting caption media sosial super engaging untuk <span className="font-semibold text-slate-800">BEM, HIMA, UKM</span>, dan pejuang danus kampus dengan gaya bahasa anak muda yang luwes!
          </p>
        </div>
      </header>

      {/* Onboarding Showcase / Carousel Presets */}
      <section className="max-w-7xl mx-auto px-4 mb-8">
        <div className="p-6 bg-white/60 rounded-3xl border border-indigo-100/40 backdrop-blur-xl">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
            <h2 className="font-display font-bold text-lg text-slate-800">
              Pilih Template Kampanye Kampus Terpopuler (Klik untuk Coba Instan)
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRESET_TOPICS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                id={`preset-${preset.id}`}
                className="group text-left p-4 bg-white hover:bg-gradient-to-br hover:from-indigo-50/70 hover:to-purple-50/70 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {preset.activity}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{preset.organization}</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-800 group-hover:text-indigo-700 transition-colors">
                    {preset.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {preset.description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-indigo-600 pt-2 border-t border-slate-50">
                  <span>Gaya: {preset.tone}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">Pakai ⚡</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Structural Workspace Layout */}
      <main id="form-section" className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: The Strategist Config Form */}
        <section className="col-span-1 lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 md:p-8 sticky top-6">
            <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-100">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-slate-800">Toko Ide Kampen</h2>
                <p className="text-xs text-slate-500">Sesuaikan dengan proker atau kegiatan divisimu</p>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-5">
              
              {/* Organization Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  Organisasi / Penanggung Jawab
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: "BEM (Badan Eksekutif)", val: "BEM (Executive Board)" },
                    { name: "HIMA (Himpunan Jurusan)", val: "HIMA / Himpunan Mahasiswa" },
                    { name: "UKM (Unit Kegiatan Mahasiswa)", val: "UKM (Student Activity Unit)" },
                    { name: "Mahasiswa Umum / Personal", val: "Mahasiswa Umum" }
                  ].map((org) => (
                    <button
                      key={org.val}
                      type="button"
                      onClick={() => setOrganization(org.val)}
                      className={`py-2 px-3 text-xs font-medium rounded-xl border transition-all text-left ${
                        organization === org.val
                          ? "bg-slate-950 text-white border-slate-950 shadow-sm"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {org.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-slate-400" />
                  Jenis Kegiatan (Proker)
                </label>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                >
                  <option value="Publikasi Event">📢 Publikasi Event / Webinar / Pensi</option>
                  <option value="Danus (Pendanaan)">💸 Danus ( Fundraising Dana Usaha )</option>
                  <option value="Open Recruitment">🤝 Open Recruitment Anggota / Panwas</option>
                  <option value="Tips & Trik Kampus">💡 Edukasi & Tips Hacks Perkuliahan</option>
                  <option value="Meme & Humas Kampus">🎭 Meme, Humor & Kehidupan Kampus</option>
                  <option value="Syukuran / Ucapan Hari Besar">🌟 Greeting / Syukuran / Hari Besar</option>
                </select>
              </div>

              {/* Topic Target & Slang Description */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-slate-400" />
                    Detail Topik / Deskripsi Kampanye
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">Beberapa baris saja</span>
                </div>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  rows={4}
                  placeholder="Misalnya: Danus jualan makaroni pedas lumer isi keju seharga 10rb demi bayar modal panggung pensi..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-sm font-normal text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                />
              </div>

              {/* Advanced Strategy Options (Tone, Audience, Platform) */}
              <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {/* Tone Form */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Nada Bicara (Tone)
                    </label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Gaul & Santai">😎 Santai / Slang Gaul</option>
                      <option value="Inspiratif">⭐ Inspiratif / Bangkit</option>
                      <option value="Humoris">🎭 Humoris / Sarkas Lucu</option>
                      <option value="FOMO / Mendesak">🚨 FOMO / Mendesak</option>
                      <option value="Formal / Sopan">💼 Formal / Sopan</option>
                      <option value="Edukatif">📚 Edukatif / Informatif</option>
                    </select>
                  </div>

                  {/* Target Audience */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Target Audiens
                    </label>
                    <select
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Semua Mahasiswa">🌍 Semua Mahasiswa</option>
                      <option value="Mahasiswa Baru (MABA)">👶 Mahasiswa Baru (MABA)</option>
                      <option value="Semester Tua / Pejuang Skripsi">🦖 Semester Tua / Skripsi</option>
                      <option value="Mahasiswa Kupu-kupu (Introvert)">🏡 Mahasiswa Kupu-kupu</option>
                      <option value="Sobat Danus & Anggota Proker">🎒 Pejuang Danus & Panitia</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Format Platform */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Format Media
                    </label>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Instagram Feed">📸 Instagram Feed</option>
                      <option value="TikTok/Reels">🎥 TikTok / Reels Video</option>
                      <option value="Carousel / Sliders">🎠 Instagram Carousel</option>
                      <option value="Twitter/X Thread">🧵 Twitter/X Thread</option>
                    </select>
                  </div>

                  {/* Visual Layout Mock Config */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                      Vibe Emulator
                    </label>
                    <div className="flex gap-1 h-7 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setMockPlatform("instagram")}
                        className={`flex-1 flex items-center justify-center rounded-lg border transition ${
                          mockPlatform === "instagram" ? "bg-indigo-100 text-indigo-700 border-indigo-200" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        IG Feed
                      </button>
                      <button
                        type="button"
                        onClick={() => setMockPlatform("tiktok")}
                        className={`flex-1 flex items-center justify-center rounded-lg border transition ${
                          mockPlatform === "tiktok" ? "bg-purple-100 text-purple-700 border-purple-200" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        TikTok
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                id="btn-generate"
                className="w-full py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 transform hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    <span>Meramu Taktik Konten...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 text-indigo-100" />
                    <span>Hasilkan Konten & Copywriting ✨</span>
                  </>
                )}
              </button>

            </form>
          </div>
        </section>

        {/* RIGHT COLUMN: Results Workspace and Interactive Previews */}
        <section className="col-span-1 lg:col-span-12 xl:col-span-7 space-y-8 lg:col-start-6">
          
          {/* Main Workspace Frame */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden min-h-[450px] flex flex-col justify-between">
            
            {/* Loading / Empty Onboarding states */}
            {isLoading && (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center my-auto min-h-[400px]">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-indigo-500 animate-pulse" />
                </div>
                <h3 className="font-display font-black text-xl text-slate-800">Meracik Keajaiban Kreatif...</h3>
                <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wider mt-1 px-4 py-1.5 bg-indigo-50 rounded-full animate-bounce">
                  &ldquo; {CAMPUS_QUOTES[quoteIdx]} &rdquo;
                </p>
                <p className="text-xs text-slate-400 mt-4 max-w-sm">
                  Gemini-3.5-flash sedang menganalisis sasaran dan kebiasaan mahasiswa untuk membuat caption berdaya pikat tinggi. Mohon tunggu sekilas!
                </p>
              </div>
            )}

            {!isLoading && !result && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center my-auto min-h-[400px] bg-gradient-to-b from-transparent to-slate-50/50">
                <div className="p-4 bg-indigo-50 rounded-full text-indigo-600 mb-4 animate-bounce">
                  <Lightbulb className="h-8 w-8" />
                </div>
                <h3 className="font-display font-bold text-xl text-slate-800">Siap Menguasai Feed Kampus?</h3>
                <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
                  Isi formulir proker di kolom kiri atau klik salah satu pilihan <span className="font-bold text-slate-800">Template Kampanye Instan</span> di atas untuk langsung menghasilkan ide segar serta caption copywriting 3 opsi wajib!
                </p>
                
                {/* Visual indicator lines showing format output */}
                <div className="mt-6 border border-slate-100 rounded-2xl p-4 bg-white/80 max-w-sm text-left shadow-sm">
                  <span className="text-[10px] uppercase font-extrabold text-[#f43f5e] bg-rose-50 px-2 py-0.5 rounded-md">Struktur Output Wajib</span>
                  <div className="mt-2 space-y-1 text-[11px] text-slate-400 font-mono">
                    <p className="text-slate-600 font-bold">Opsi [Nomor]: [Gaya Bahasa]</p>
                    <p><span className="text-indigo-600 font-semibold">Hook:</span> (Stopping power penarik perhatian)</p>
                    <p><span className="text-indigo-600 font-semibold">Body:</span> (Inti pesan ringkas & ngena)</p>
                    <p><span className="text-indigo-600 font-semibold font-sans">CTA:</span> (Ajakan bertindak jelas)</p>
                    <p><span className="text-indigo-600 font-semibold font-mono">Hashtags:</span> (3-5 tagar tren)</p>
                  </div>
                </div>
              </div>
            )}

            {/* Generated Results Area */}
            {!isLoading && result && (
              <div className="flex-1 flex flex-col">
                
                {/* Result Segments Headers */}
                <div className="flex bg-slate-100 p-1.5 border-b border-slate-200">
                  <button
                    onClick={() => setActiveTab("caption")}
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold rounded-2xl transition-all ${
                      activeTab === "caption"
                        ? "bg-white text-slate-900 shadow-md"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Instagram className="h-4 w-4 text-rose-500" />
                    <span>Copywriting Caption 📝</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("ideas")}
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-bold rounded-2xl transition-all ${
                      activeTab === "ideas"
                        ? "bg-white text-slate-900 shadow-md"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    <span>Ide Konten Kreatif 💡</span>
                  </button>
                </div>

                {/* Tab: Copywriting Captions */}
                <div className="p-6 md:p-8 flex-1">
                  {activeTab === "caption" && (
                    <div className="space-y-6">
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-medium font-sans">
                          Dibuat khusus untuk <strong className="text-slate-700">{organization}</strong> • {platform}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[10px] font-bold text-slate-500 uppercase">3 Opsi Tersedia</span>
                        </div>
                      </div>

                      {/* Stack of 3 Options */}
                      <div className="grid grid-cols-1 gap-6">
                        {result.captions.map((cap) => (
                          <div
                            key={cap.id}
                            className={`p-5 rounded-2xl border transition-all duration-300 relative ${
                              selectedCaption?.id === cap.id
                                ? "bg-indigo-50/50 border-indigo-200 shadow-md"
                                : "bg-slate-50/30 border-slate-100 hover:bg-slate-50/70"
                            }`}
                          >
                            {/* Option Heading Banner */}
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                              <span className="font-display font-black text-sm text-indigo-700 bg-indigo-100 px-3 py-1 rounded-full flex items-center gap-1">
                                <span>Opsi {cap.id}</span>
                                <span className="text-slate-400">•</span>
                                <span className="font-sans font-bold text-xs text-indigo-900 capitalize">{cap.approach}</span>
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => {
                                    setSelectedCaption(cap);
                                    setMockPlatform(platform.includes("TikTok") ? "tiktok" : "instagram");
                                    // Feedback
                                    setFeedback(`Mengunggah Opsi ${cap.id} ke Mockup Preview Handphone di bawah! 📱`);
                                    setTimeout(() => setFeedback(null), 2500);
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold text-indigo-600 bg-white hover:bg-indigo-100 rounded-lg border border-indigo-200 transition cursor-pointer flex items-center gap-1"
                                  title="Pratinjau di Handphone"
                                >
                                  <Smartphone className="h-3 w-3" />
                                  <span>Preview Mockup</span>
                                </button>

                                <button
                                  onClick={() => handleCopy(formatCaptionForCopy(cap), `Opsi ${cap.id}`)}
                                  className="p-1 px-2.5 bg-white hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600 transition flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer"
                                  title="Salin Opsi Ini"
                                >
                                  <Copy className="h-3 w-3" />
                                  <span>Salin</span>
                                </button>
                              </div>
                            </div>

                            {/* Standardized Content blocks */}
                            <div className="space-y-3.5 text-sm leading-relaxed text-slate-800">
                              <div>
                                <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#f43f5e] block mb-0.5">Hook</span>
                                <p className="font-black text-slate-900 border-l-4 border-[#f43f5e] pl-2 bg-[#f43f5e]/5 py-1.5 rounded-r">
                                  {cap.hook}
                                </p>
                              </div>

                              <div>
                                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 block mb-0.5">Body</span>
                                <p className="font-normal pr-4 select-all whitespace-pre-line">{cap.body}</p>
                              </div>

                              <div className="flex items-start gap-1">
                                <div className="flex-1">
                                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-500 block mb-0.5">Call to Action (CTA)</span>
                                  <p className="font-bold text-indigo-700 bg-indigo-50/60 p-2 rounded-xl text-xs">{cap.cta}</p>
                                </div>
                              </div>

                              <div>
                                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 block mb-0.5">Hashtags</span>
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  {cap.hashtags.map((tag, idx) => (
                                    <span
                                      key={idx}
                                      onClick={() => handleCopy(tag, tag)}
                                      className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-100 hover:text-indigo-800 px-2 py-0.5 rounded-md cursor-pointer transition"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Scheduler Board widget */}
                            <div className="mt-4 pt-4 border-t border-slate-100/80 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50 -mx-5 -mb-5 p-4 rounded-b-2xl">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-400" />
                                <span className="text-xs text-slate-500">Plan Poster:</span>
                                <div className="flex gap-1.5 items-center">
                                  <input
                                    type="date"
                                    value={scheduleDate}
                                    onChange={(e) => setScheduleDate(e.target.value)}
                                    className="bg-white px-2 py-1 border border-slate-200 rounded text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  />
                                  <input
                                    type="time"
                                    value={scheduleTime}
                                    onChange={(e) => setScheduleTime(e.target.value)}
                                    className="bg-white px-1.5 py-1 border border-slate-200 rounded text-xs text-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  />
                                </div>
                              </div>
                              <button
                                onClick={() => handleSaveDraft(cap)}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold font-sans transition flex items-center gap-1 cursor-pointer"
                              >
                                <Bookmark className="h-3 w-3" />
                                <span>Simpan Jadwal Rencana</span>
                              </button>
                            </div>

                          </div>
                        ))}
                      </div>

                    </div>
                  )}

                  {/* Tab: Content Ideas Suggestions */}
                  {activeTab === "ideas" && (
                    <div className="space-y-6">
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-medium font-sans">
                          Ide Kampanye Viral • Untuk {platform}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-amber-500" />
                          <span className="text-[10px] font-bold text-slate-500 uppercase">3 Ide Segar</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {result.ideas.map((idea) => (
                          <div
                            key={idea.id}
                            className="bg-radial from-amber-50/10 to-amber-100/5 hover:from-slate-50 hover:to-white border border-amber-200/50 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow transition duration-200"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-extrabold text-[#d97706] bg-amber-100 px-2 py-0.5 rounded-full">
                                  Ide #{idea.id}
                                </span>
                              </div>
                              <h4 className="font-display font-bold text-sm text-slate-800 mb-2">
                                {idea.title}
                              </h4>
                              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                                <strong className="text-slate-800 block text-[10px] uppercase font-bold tracking-wider mb-0.5">Konsep:</strong>
                                {idea.concept}
                              </p>
                              
                              <div className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-dotted border-slate-200 space-y-2 mb-3">
                                <div>
                                  <strong className="text-slate-800 text-[9px] uppercase font-bold block">Adengan/Visual:</strong>
                                  <span className="text-[11px] text-indigo-700 italic font-medium">{idea.visual}</span>
                                </div>
                                <div className="border-t border-slate-100 pt-1.5">
                                  <strong className="text-slate-800 text-[9px] uppercase font-bold block">Teks Di Layar:</strong>
                                  <span className="text-xs font-mono font-bold bg-slate-50 px-1 rounded block mt-0.5 text-center">{idea.textOnScreen}</span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-500 bg-amber-50/40 p-2 rounded-lg leading-relaxed">
                              <span className="font-black text-amber-700 uppercase tracking-widest block mb-0.5">Faktor Viral</span>
                              {idea.slangReason}
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Bottom visual indicator branding (No port tracking or slop telemetry, humble description) */}
            <div className="bg-slate-50/80 px-6 py-4 border-t border-slate-100 text-slate-400 text-xs text-center flex items-center justify-center gap-2">
              <span className="font-display text-slate-500 font-bold">KampusKreatif AI</span>
              <span>•</span>
              <span>Ditenagai AI Studio & Gemini 3.5-flash</span>
            </div>

          </div>

          {/* ACTIVE SMARTPHONE EMULATOR SCREEN */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl overflow-hidden relative border border-slate-800">
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-32 h-4.5 bg-black rounded-full z-10 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-800 inline-block mr-2" />
              <div className="w-8 h-1 bg-slate-900 rounded-full inline-block" />
            </div>

            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-indigo-400" />
                <span className="font-display font-medium text-xs tracking-wider">PREVIEW SCREEN EMULATOR</span>
              </div>
              <div className="flex bg-slate-800 p-0.5 rounded-lg text-xs font-medium">
                <button
                  onClick={() => setMockPlatform("instagram")}
                  className={`px-3 py-1 rounded-md transition ${
                    mockPlatform === "instagram" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Instagram
                </button>
                <button
                  onClick={() => setMockPlatform("tiktok")}
                  className={`px-3 py-1 rounded-md transition ${
                    mockPlatform === "tiktok" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  TikTok
                </button>
              </div>
            </div>

            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 relative max-w-sm mx-auto overflow-hidden">
              
              {mockPlatform === "instagram" ? (
                // Instagram Post Preview Style
                <div className="space-y-3 font-sans text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 flex items-center justify-center p-0.5">
                        <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center text-[10px] font-black tracking-widest text-indigo-200 uppercase">
                          {organization.substring(0, 2)}
                        </div>
                      </div>
                      <div>
                        <div className="font-bold text-slate-200 flex items-center gap-1">
                          <span>{organization.split(" ")[0].toLowerCase()}_unyu</span>
                          <span className="w-3 h-3 rounded-full bg-sky-500 flex items-center justify-center text-[7px] text-white">✓</span>
                        </div>
                        <div className="text-[9px] text-slate-400">Kampus Universitas • Sponsored</div>
                      </div>
                    </div>
                    <span className="text-lg text-slate-400">•••</span>
                  </div>

                  {/* Simulated Image Display in Feed */}
                  <div className="bg-slate-900 aspect-square rounded-lg flex flex-col items-center justify-center text-center p-6 border border-slate-800 relative bg-cover bg-center" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.85)), url('https://picsum.photos/400/400')" }}>
                    <div className="relative z-10 max-w-xs">
                      <div className="inline-block px-2 py-0.5 bg-rose-600 text-[9px] font-bold text-white rounded mb-2 uppercase">
                        {activity}
                      </div>
                      <h4 className="text-sm font-display font-black tracking-tight text-white mb-2 leading-snug uppercase">
                        {topic ? topic.substring(0, 70) + "..." : "Pamflet Proker Kamu"}
                      </h4>
                      <p className="text-[10px] text-indigo-300 font-bold tracking-widest">{organization.toUpperCase()}</p>
                    </div>
                    <div className="absolute bottom-3 right-3 text-[9px] bg-black/60 px-2 py-0.5 rounded text-slate-400">
                      1/10
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex justify-between text-lg text-slate-300">
                    <div className="flex gap-4">
                      <span>❤️</span>
                      <span>💬</span>
                      <span>🔗</span>
                    </div>
                    <span>🔖</span>
                  </div>

                  {/* Caption block */}
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    <p className="font-bold text-slate-200">
                      {organization.split(" ")[0].toLowerCase()}_unyu{" "}
                      <span className="font-normal text-slate-300 text-xs">
                        {selectedCaption ? selectedCaption.hook : "⚠️ Silakan generate atau pilih salah satu opsi caption di atas terlebih dahulu untuk memunculkan teks di sini!"}
                      </span>
                    </p>
                    {selectedCaption && (
                      <>
                        <p className="text-slate-300 whitespace-pre-line text-xs">{selectedCaption.body}</p>
                        <p className="font-black text-indigo-400 text-xs">{selectedCaption.cta}</p>
                        <p className="text-[#a5b4fc] font-semibold text-[11px] tracking-wide mt-1.5">
                          {selectedCaption.hashtags.join(" ")}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                // TikTok Preview Style
                <div className="relative aspect-[9/16] w-full rounded-xl overflow-hidden bg-cover bg-center text-white" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.75)), url('https://picsum.photos/400/700')" }}>
                  
                  {/* Top Header */}
                  <div className="absolute top-4 left-0 right-0 flex justify-center gap-4 text-xs font-bold text-slate-300 z-10">
                    <span>Teman</span>
                    <span className="text-white border-b-2 border-white pb-1">Mengikuti</span>
                    <span>Untuk Anda</span>
                  </div>

                  {/* Interactive UI Side Toolbar */}
                  <div className="absolute bottom-28 right-2 flex flex-col items-center gap-4 z-10">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-[10px] font-black uppercase text-white shadow">
                        {organization.substring(0,2)}
                      </div>
                      <span className="absolute -bottom-1 left-2.5 bg-rose-500 text-[8px] text-white rounded-full px-1 font-bold">+</span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xl">❤️</span>
                      <span className="text-[10px] font-bold text-slate-300">12.4K</span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xl">💬</span>
                      <span className="text-[10px] font-bold text-slate-300 text-shadow-sm">489</span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-xl">⭐</span>
                      <span className="text-[10px] font-bold text-slate-300">2.1K</span>
                    </div>
                  </div>

                  {/* Overlays texts */}
                  <div className="absolute top-1/3 left-4 right-12 z-10">
                    <div className="bg-black/70 backdrop-blur-sm border border-indigo-500/30 p-4 rounded-xl max-w-xs text-center transform -rotate-2 shadow-2xl">
                      <p className="text-amber-300 text-[10px] font-bold tracking-wider uppercase mb-1">Overlay TikTok Screen</p>
                      <h5 className="font-display font-black text-xs md:text-sm tracking-tight text-white uppercase">
                        {result && result.ideas[0] ? result.ideas[0].textOnScreen : (topic ? topic.substring(0, 50) + "..." : "Teks overlay di video")}
                      </h5>
                    </div>
                  </div>

                  {/* Bottom Text Description overlay */}
                  <div className="absolute bottom-4 left-4 right-16 text-xs z-10 space-y-1 bg-gradient-to-t from-black/80 p-2 rounded-lg">
                    <p className="font-bold text-slate-100 italic">@{organization.split(" ")[0].toLowerCase()}_unyu</p>
                    <p className="text-slate-200 line-clamp-2">
                      {selectedCaption ? selectedCaption.hook : "Ciptakan caption di kiri terlebih dulu!"}
                    </p>
                    {selectedCaption && (
                      <p className="text-slate-300 line-clamp-2 text-[11px]">
                        {selectedCaption.body}
                      </p>
                    )}
                    <p className="text-indigo-300 font-bold block overflow-ellipsis line-clamp-1 text-[11px] mt-1">
                      {selectedCaption ? selectedCaption.hashtags.join(" ") : "#fyp #foryou #kampus"}
                    </p>
                  </div>

                </div>
              )}
              
            </div>
            
            <p className="text-[10px] text-center text-slate-500 mt-2 font-mono">
              Pratinjau ini mengemulasikan batas baris dan &ldquo;Stopping Power&rdquo; tampilan hook utama agar caption Anda tidak terpotong (truncated) secara buruk di feed asli.
            </p>
          </div>

          {/* DRAFT BOARD & LOCAL CONTENT CALENDAR ARCHIVE */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-600" />
                <h3 className="font-display font-bold text-lg text-slate-800">Draft Rencana Jadwal Konten Kampus</h3>
              </div>
              {savedDrafts.length > 0 && (
                <button
                  onClick={() => {
                    setSavedDrafts([]);
                    localStorage.removeItem("kampuskreatif_drafts");
                    setFeedback("Seluruh jadwal draft berhasil dibersihkan! 🧹");
                    setTimeout(() => setFeedback(null), 2500);
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Hapus Semua</span>
                </button>
              )}
            </div>

            {saveSuccess && (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-4 py-2.5 rounded-xl mb-4 font-sans font-medium">
                Sip! Konten berhasil dijadwalkan secara lokal di browser kamu. Cek daftarnya di bawah 👇
              </div>
            )}

            {savedDrafts.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Bookmark className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs">Belum ada konten yang dijadwalkan.</p>
                <p className="text-[10px] text-slate-400 mt-1">Klik &ldquo;Simpan Jadwal Rencana&rdquo; pada opsi copywriting di atas untuk memulai!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {savedDrafts.map((draft) => (
                  <div key={draft.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-white bg-slate-800 px-1.5 py-0.5 rounded">
                          {draft.organization.split(" ")[0]}
                        </span>
                        <span className="text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                          {draft.activity}
                        </span>
                        <span className="text-xs text-slate-400">{draft.title}</span>
                      </div>
                      <p className="text-xs font-black text-slate-800 line-clamp-1">{draft.caption.hook}</p>
                      <p className="text-[10px] text-slate-500 line-clamp-2">{draft.caption.body}</p>
                    </div>

                    <div className="flex items-center gap-3.5 justify-between md:justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
                      <div className="text-left md:text-right">
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                          <span>{draft.scheduledDate}</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Jam Tayang: {draft.scheduledTime} WIB</span>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => handleCopy(formatCaptionForCopy(draft.caption), `Draft ${draft.title}`)}
                          className="p-1 px-2.5 bg-white hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600 transition flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Salin</span>
                        </button>
                        <button
                          onClick={() => handleDeleteDraft(draft.id)}
                          className="p-1 bg-white hover:bg-rose-50 rounded-lg border border-slate-200 text-rose-500 hover:text-rose-700 transition cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>

      </main>

    </div>
  );
}
