import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { formatMathForGoogleForms } from './src/utils/mathFormatter.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));

// Initialize Google GenAI client (server-side only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper with retry for temporary 503/429 spikes and model fallback
async function generateWithRetry(params: any, maxRetries = 2) {
  const modelsToTry = [params.model || 'gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model: modelName,
        });
      } catch (err: any) {
        lastError = err;
        const errMsg = typeof err === 'string' ? err : err?.message || JSON.stringify(err);
        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          errMsg.includes('503') ||
          errMsg.includes('high demand') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('RESOURCE_EXHAUSTED');

        if (!isTransient) {
          throw err;
        }
        console.warn(`Attempt with ${modelName} returned temporary error. Trying next...`);
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }
  throw lastError || new Error('Gagal memanggil Gemini AI.');
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Endpoint: AI Generate Questions from Prompt / Topic
app.post('/api/ai/generate', async (req, res) => {
  try {
    const {
      topic = 'Pengetahuan Umum',
      subject = '',
      grade = 'Umum',
      count = 5,
      questionType = 'RADIO', // RADIO (Pilihan Ganda), CHECKBOX, SHORT_ANSWER, PARAGRAPH
      optionsCount = 5,
      difficulty = 'Sedang',
      contextText = '',
    } = req.body;

    const systemInstruction = `Anda adalah ahli pembuat soal ujian dan kurikulum pendidikan profesional Indonesia.
Tugas Anda adalah membuat soal evaluasi berkualitas tinggi sesuai standar penilaian kurikulum (AKM/HOTS/Kurikulum Merdeka).
Bahasa pengantar yang digunakan harus Bahasa Indonesia yang baik dan baku, kecuali untuk soal bahasa asing.
Pastikan kunci jawaban akurat dan berikan pembahasan/penjelasan yang mendalam dan mudah dipahami.
Format opsi jawaban harus rapi tanpa mengulang huruf opsi di dalam isi teks (misal: jika opsi adalah 'A. Jakarta', berikan 'Jakarta').

PEDOMAN KHUSUS SOAL MATEMATIKA, FISIKA, & SAINS (AGAR TIDAK BERANTAKAN DI GOOGLE FORM):
Google Forms TIDAK mendukung sintaks LaTeX ($...$, \\frac{}{}, dll).
Oleh karena itu, SEMUA rumus, persamaan, pangkat, dan simbol matematika WAJIB dituliskan menggunakan karakter UNICODE yang rapi dan standar:
- Gunakan simbol pangkat Unicode: misal x², y³, xⁿ, 10⁻⁵, (x + 1)², x⁴ (JANGAN menulis x^2 atau x^{2}).
- Gunakan simbol indeks/subskrip Unicode: misal x₁, x₂, aₙ, H₂O, CO₂ (JANGAN menulis x_1 atau x_{1}).
- Gunakan pecahan rapi: misal ½, ¼, ¾, ⅓, atau bentuk linier rapi (a + b) / (c + d) (JANGAN menulis \\frac{a+b}{c+d}).
- Gunakan simbol matematika Unicode standar: √, ±, ×, ÷, ≤, ≥, ≠, ≈, π, θ, α, β, Δ, °, ∫, ∑, ∞, ∅, ∈, → (JANGAN menulis kode backslash LaTeX seperti \\sqrt, \\pm, \\times).
- JANGAN menuliskan tanda dollar ($) atau kurung LaTeX di sekitar rumus matematika.`;

    const userPrompt = `Buatlah ${count} butir soal ${questionType === 'RADIO' ? 'Pilihan Ganda' : questionType} dengan rincian:
- Topik / Materi: ${topic}
${subject ? `- Mata Pelajaran: ${subject}` : ''}
- Tingkat / Jenjang: ${grade}
- Tingkat Kesulitan: ${difficulty}
${questionType === 'RADIO' ? `- Jumlah Opsi per Soal: ${optionsCount} opsi (${optionsCount === 5 ? 'A, B, C, D, E' : 'A, B, C, D'})` : ''}
${contextText ? `- Berdasarkan materi acuan berikut:\n"""\n${contextText.slice(0, 4000)}\n"""` : ''}

Ketentuan:
1. Soal harus mendalam, bervariasi, dan relevan dengan materi.
2. Setiap soal memiliki bobot poin (default 10 poin).
3. Berikan kunci jawaban yang tepat serta pembahasan ringkas dan jelas.
4. Jika terdapat rumus matematika atau sains, pastikan ditulis dalam format Unicode rapi (misal x², √(x), ½, ±, π).`;

    const response = await generateWithRetry({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        maxOutputTokens: 32768,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Judul kuis/formulir yang sesuai dengan topik' },
            description: { type: Type.STRING, description: 'Petunjuk pengerjaan soal' },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Teks pertanyaan/soal' },
                  type: {
                    type: Type.STRING,
                    description: 'RADIO untuk pilihan ganda, CHECKBOX untuk kotak centang, SHORT_ANSWER untuk isian singkat, PARAGRAPH untuk uraian',
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Daftar pilihan jawaban untuk tipe RADIO atau CHECKBOX',
                  },
                  correctAnswer: {
                    type: Type.STRING,
                    description: 'Teks jawaban yang benar atau huruf opsi jawaban benar (contoh: teks opsi yang tepat)',
                  },
                  points: { type: Type.INTEGER, description: 'Bobot nilai soal (default 10)' },
                  explanation: { type: Type.STRING, description: 'Pembahasan ringkas kunci jawaban' },
                },
                required: ['title', 'type', 'points'],
              },
            },
          },
          required: ['title', 'description', 'questions'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');

    // Clean and normalize math notation for Google Forms
    if (parsedData.title) parsedData.title = formatMathForGoogleForms(parsedData.title);
    if (parsedData.description) parsedData.description = formatMathForGoogleForms(parsedData.description);
    if (Array.isArray(parsedData.questions)) {
      parsedData.questions = parsedData.questions.map((q: any) => ({
        ...q,
        title: formatMathForGoogleForms(q.title || ''),
        options: Array.isArray(q.options) ? q.options.map((opt: string) => formatMathForGoogleForms(opt)) : [],
        correctAnswer: q.correctAnswer ? formatMathForGoogleForms(q.correctAnswer) : '',
        explanation: q.explanation ? formatMathForGoogleForms(q.explanation) : '',
      }));
    }

    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error generating questions with Gemini:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Gagal membuat soal dengan AI Gemini. Silakan coba kembali.',
    });
  }
});

// Endpoint: AI Parse Raw Text / Document Content into Form Questions
app.post('/api/ai/parse', async (req, res) => {
  try {
    const { rawText, defaultPoints = 10 } = req.body;

    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ success: false, error: 'Teks dokumen kosong atau tidak valid.' });
      return;
    }

    const systemInstruction = `Anda adalah asisten parsing dokumen soal ujian ke struktur Google Form.
Tugas Anda adalah mengekstrak semua nomor soal, pertanyaan, pilihan jawaban (A, B, C, D, E), kunci jawaban, dan pembahasan dari teks masukan (hasil ekstrak Word atau salinan teks).
Pertahankan isi pertanyaan secara utuh. Jika terdapat kunci jawaban di teks (seperti 'Kunci: B' atau 'Jawaban: A'), identifikasi dan tentukan teks opsi yang benar.
Jika kunci jawaban tidak tertulis eksplisit dalam teks, analisis dan tentukan opsi yang paling tepat sebagai kunci jawaban.

PENTING UNTUK SOAL MATEMATIKA, FISIKA, & SAINS:
Google Form tidak mendukung LaTeX ($...$, \\frac, dll).
Semua simbol matematika, rumus, pecahan, eksponen, dan akar harus diubah menjadi teks Unicode rapi:
- Pangkat: x², y³, xⁿ, 10⁻⁵, (a+b)²
- Subskrip: x₁, x₂, aₙ, H₂O
- Pecahan: ½, ¼, ¾ atau (a)/(b)
- Simbol: √, ±, ×, ÷, ≤, ≥, ≠, ≈, π, θ, °, Δ, ∫, ∑, ∞, →`;

    const userPrompt = `Ekstrak dan ubah teks bank soal berikut menjadi struktur soal Google Form:

"""
${rawText.slice(0, 25000)}
"""

Ketentuan parsing:
1. Bersihkan prefiks penomoran huruf dari isi teks opsi jika berulang (opsi harus berisi teks jawabannya).
2. Tentukan 'type': jika memiliki opsi A-D/E gunakan 'RADIO', jika pilihan majemuk gunakan 'CHECKBOX', jika isian gunakan 'SHORT_ANSWER', jika uraian gunakan 'PARAGRAPH'.
3. Set correctAnswer dengan teks persis dari opsi yang benar.
4. Set points default ${defaultPoints} poin per soal.
5. Buatkan title dan description formulir yang representatif.
6. Notasi matematika (pangkat, akar, pecahan, simbol) wajib disajikan dalam Unicode standar yang rapi.`;

    const response = await generateWithRetry({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        maxOutputTokens: 32768,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Judul kuis/formulir yang terdeteksi dari dokumen' },
            description: { type: Type.STRING, description: 'Deskripsi atau petunjuk umum kuis' },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Teks pertanyaan' },
                  type: { type: Type.STRING, description: 'RADIO, CHECKBOX, SHORT_ANSWER, atau PARAGRAPH' },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Daftar pilihan jawaban',
                  },
                  correctAnswer: {
                    type: Type.STRING,
                    description: 'Teks jawaban yang benar',
                  },
                  points: { type: Type.INTEGER, description: 'Bobot nilai soal' },
                  explanation: { type: Type.STRING, description: 'Pembahasan kunci jawaban jika ada' },
                },
                required: ['title', 'type', 'points'],
              },
            },
          },
          required: ['title', 'description', 'questions'],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');

    // Clean and normalize math notation for Google Forms
    if (parsedData.title) parsedData.title = formatMathForGoogleForms(parsedData.title);
    if (parsedData.description) parsedData.description = formatMathForGoogleForms(parsedData.description);
    if (Array.isArray(parsedData.questions)) {
      parsedData.questions = parsedData.questions.map((q: any) => ({
        ...q,
        title: formatMathForGoogleForms(q.title || ''),
        options: Array.isArray(q.options) ? q.options.map((opt: string) => formatMathForGoogleForms(opt)) : [],
        correctAnswer: q.correctAnswer ? formatMathForGoogleForms(q.correctAnswer) : '',
        explanation: q.explanation ? formatMathForGoogleForms(q.explanation) : '',
      }));
    }

    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error parsing text with Gemini:', error);
    res.status(500).json({
      success: false,
      error: error?.message || 'Gagal memproses dokumen dengan AI. Silakan periksa format teks dokumen.',
    });
  }
});

// Mount Vite or serve static assets
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Server ready on port ${port}`);
});
