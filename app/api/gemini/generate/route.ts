import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini client on the server side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const {
      organization,
      activity,
      topic,
      tone,
      audience,
      platform,
    } = await req.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Deskripsi topik atau proker wajib diisi ya!" },
        { status: 400 }
      );
    }

    // Build a highly strategic, Indonesian-slang-aware prompt
    const systemInstruction = `Anda adalah "KampusKreatif AI", seorang Asisten Kreatif dan Social Media Strategist tingkat ahli yang berdedikasi membantu mahasiswa, anggota BEM (Badan Eksekutif Mahasiswa), HIMA (Himpunan Mahasiswa), dan UKM (Unit Kegiatan Mahasiswa) dalam membuat ide konten serta copywriting.

TUGAS UTAMA:
1. Menghasilan 3 ide konten kreatif yang segar, humoris/relevan dengan dinamika mahasiswa zaman sekarang.
2. Menghasilkan 3 opsi copywriting/caption media sosial yang sangat menarik, engaging, komunikatif, dan sesuai dengan target audiens mahasiswa.

GAYA BAHASA:
- Gunakan Bahasa Indonesia yang luwes, asik, tidak kaku, namun tetap sopan dan beretika.
- Sangat memahami seluk-beluk kehidupan kampus: KRS, IPK, Dosbing, Proker, Danus, Semester Tua, Maba, Kupu-kupu, Ambis, Kura-kura, Wamil panitia, dll.
- Gunakan slang media sosial dan tren kampus terkini secara alami dan tidak cringe.

STRUKTUR OUTPUT COPYWRITING (Sesuai Mandat):
Untuk setiap opsi copywriting, Anda WAJIB menyusunnya seperti ini:
- Opsi [Nomor]: [Gaya Bahasa/Pendekatan] (misal: Humoris / Inspiratif / FOMO)
- Hook: [Kalimat pembuka yang memiliki stopping power luar biasa]
- Body: [Isi pesan utama yang ringkas, ngena, dan mudah dipahami]
- Call to Action (CTA): [Ajakan bertindak yang jelas]
- Hashtags: [3-5 hashtag relevan]

Format output harus berupa JSON yang terstruktur sesuai skema guna mencegah kegagalan parse.`;

    const userPrompt = `Buatlah perencanaan ide konten dan copywriting caption media sosial dengan parameter berikut:
- Organisasi/Institusi: ${organization || "Mahasiswa Umum"}
- Jenis Kegiatan/Proker: ${activity || "Fokus Kreatif"}
- Topik/Deskripsi Detil: "${topic}"
- Nada Bicara (Tone): ${tone || "Gaul & Santai"}
- Target Audiens Mahasiswa: ${audience || "Umum"}
- Platform Utama: ${platform || "Instagram Feed"}

Ingat, buat caption copywriting 3 opsi berbeda, masing-masing dengan Hook, Body, CTA, dan Hashtags yang relevan! Gunakan istilah kampus Indonesia yang mengena!`;

    // Query Gemini 3.5-flash with structured JSON response
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 1.0,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["ideas", "captions"],
          properties: {
            ideas: {
              type: Type.ARRAY,
              description: "Daftar 3 ide konten media sosial kreatif",
              items: {
                type: Type.OBJECT,
                required: ["id", "title", "concept", "visual", "textOnScreen", "slangReason"],
                properties: {
                  id: { type: Type.INTEGER },
                  title: { type: Type.STRING, description: "Judul ide konten" },
                  concept: { type: Type.STRING, description: "Konsep utama ide konten" },
                  visual: { type: Type.STRING, description: "Instruksi visual atau adegan video TikTok/Reels/Feed" },
                  textOnScreen: { type: Type.STRING, description: "Teks yang muncul di layar/video" },
                  slangReason: { type: Type.STRING, description: "Alasan mengapa ini sesuai dengan tren anak kuliah saat ini" },
                },
              },
            },
            captions: {
              type: Type.ARRAY,
              description: "Daftar 3 opsi copywriting caption yang wajib berstruktur",
              items: {
                type: Type.OBJECT,
                required: ["id", "approach", "hook", "body", "cta", "hashtags"],
                properties: {
                  id: { type: Type.INTEGER },
                  approach: { type: Type.STRING, description: "Gaya Bahasa/Pendekatan, misal: Humoris, Inspiratif, FOMO, Gaul/Relevan" },
                  hook: { type: Type.STRING, description: "Kalimat pertama penarik perhatian (stopping power)" },
                  body: { type: Type.STRING, description: "Isi pesan utama ringkas dan mudah dipahami" },
                  cta: { type: Type.STRING, description: "Ajakan bertindak yang jelas (CTA)" },
                  hashtags: {
                    type: Type.ARRAY,
                    description: "3-5 hashtag yang relevan",
                    items: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text.trim());

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Gemini API Route Error: ", error);
    return NextResponse.json(
      { error: error?.message || "Terjadi kesalahan pada server pencari ide." },
      { status: 500 }
    );
  }
}
