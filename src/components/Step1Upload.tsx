import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Sparkles,
  Download,
  AlertCircle,
  Wand2,
  BookOpen,
  ArrowRight,
  ClipboardPaste,
  Loader2,
} from 'lucide-react';
import { extractTextFromDocx, parseLocalQuestions, downloadSampleBankSoalDocx } from '../services/docxParser';
import { FormDataState } from '../types/form';
import { SAMPLE_FORMS, DEFAULT_THEME } from '../data/sampleQuestions';

interface Step1UploadProps {
  onDataLoaded: (formData: FormDataState) => void;
}

async function parseApiJson(res: Response) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Fitur AI memerlukan server backend aktif. Pada hosting statis (seperti GitHub Pages), silakan gunakan Upload Word (.docx) atau tab Tempel Teks dengan format 1. Soal... A. Opsi...'
    );
  }
  return res.json();
}

export const Step1Upload: React.FC<Step1UploadProps> = ({ onDataLoaded }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'ai' | 'paste'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // AI Generator state
  const [aiTopic, setAiTopic] = useState('Sistem Peredaran Darah Manusia');
  const [aiSubject, setAiSubject] = useState('Biologi');
  const [aiGrade, setAiGrade] = useState('SMA Kelas 11');
  const [aiCount, setAiCount] = useState(5);
  const [aiDifficulty, setAiDifficulty] = useState('Sedang');
  const [aiType, setAiType] = useState('RADIO');
  const [aiContext, setAiContext] = useState('');

  // Manual text paste state
  const [pastedText, setPastedText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file drop & upload
  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.docx')) {
      setErrorMessage('Mohon unggah file dengan format Microsoft Word (.docx).');
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      // 1. Extract raw text from docx via mammoth
      const extractedText = await extractTextFromDocx(file);
      if (!extractedText.trim()) {
        throw new Error('Dokumen Word tampaknya kosong atau tidak memiliki teks yang terbaca.');
      }

      // 2. Try parsing questions with heuristic regex
      const parsed = parseLocalQuestions(extractedText);

      // If heuristic found fewer than 1 question or irregular, provide AI fallback option
      if (parsed.questions.length === 0) {
        const response = await fetch('/api/ai/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rawText: extractedText }),
        });
        const json = await parseApiJson(response);
        if (json.success && json.data.questions?.length > 0) {
          onDataLoaded({
            title: json.data.title || file.name.replace(/\.docx$/i, ''),
            description: json.data.description || 'Pilihlah salah satu jawaban yang benar.',
            questions: json.data.questions.map((q: any, idx: number) => ({
              id: 'q_' + idx,
              title: q.title,
              type: q.type || 'RADIO',
              options: q.options || ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
              correctAnswer: q.correctAnswer || (q.options ? q.options[0] : ''),
              points: q.points || 10,
              explanation: q.explanation || '',
              required: true,
            })),
            theme: { ...DEFAULT_THEME },
          });
          return;
        } else {
          throw new Error('Tidak dapat mendeteksi nomor soal pada dokumen. Silakan periksa format penomoran (contoh: 1. Soal... A. Opsi...).');
        }
      }

      onDataLoaded({
        title: parsed.title || file.name.replace(/\.docx$/i, ''),
        description: parsed.description,
        questions: parsed.questions,
        theme: { ...DEFAULT_THEME },
      });
    } catch (err: any) {
      console.error('File parsing error:', err);
      setErrorMessage(err.message || 'Gagal memproses file Word. Pastikan format dokumen valid.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // AI Generator Handler
  const handleGenerateAI = async () => {
    if (!aiTopic.trim()) {
      setErrorMessage('Silakan masukkan topik atau materi soal.');
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          subject: aiSubject,
          grade: aiGrade,
          count: aiCount,
          difficulty: aiDifficulty,
          questionType: aiType,
          contextText: aiContext,
        }),
      });

      const resData = await parseApiJson(res);
      if (!res.ok || !resData.success) {
        throw new Error(resData.error || 'Gagal menghasilkan soal dari AI.');
      }

      const generated = resData.data;
      onDataLoaded({
        title: generated.title || `Soal ${aiSubject || aiTopic}`,
        description: generated.description || `Ujian ${aiGrade} topik ${aiTopic}`,
        questions: generated.questions.map((q: any, idx: number) => ({
          id: 'q_' + idx + '_' + Math.random().toString(36).substring(2, 6),
          title: q.title,
          type: q.type || 'RADIO',
          options: q.options || ['Opsi 1', 'Opsi 2', 'Opsi 3', 'Opsi 4'],
          correctAnswer: q.correctAnswer || (q.options ? q.options[0] : ''),
          points: q.points || 10,
          explanation: q.explanation || '',
          required: true,
        })),
        theme: { ...DEFAULT_THEME },
      });
    } catch (err: any) {
      console.error('AI generation error:', err);
      setErrorMessage(err.message || 'Gagal membuat soal dengan AI.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Manual Text Parse Handler
  const handleParseText = async () => {
    if (!pastedText.trim()) {
      setErrorMessage('Silakan tempel teks soal terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const localResult = parseLocalQuestions(pastedText);
      if (localResult.questions.length >= 2) {
        onDataLoaded({
          title: localResult.title || 'Bank Soal Ujian',
          description: localResult.description,
          questions: localResult.questions,
          theme: { ...DEFAULT_THEME },
        });
        return;
      }

      const res = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: pastedText }),
      });
      const data = await parseApiJson(res);
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Format teks tidak dapat diidentifikasi.');
      }

      onDataLoaded({
        title: data.data.title || 'Bank Soal Ujian',
        description: data.data.description || 'Pilihlah salah satu jawaban yang benar.',
        questions: data.data.questions.map((q: any, idx: number) => ({
          id: 'q_' + idx,
          title: q.title,
          type: q.type || 'RADIO',
          options: q.options || ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
          correctAnswer: q.correctAnswer || (q.options ? q.options[0] : ''),
          points: q.points || 10,
          explanation: q.explanation || '',
          required: true,
        })),
        theme: { ...DEFAULT_THEME },
      });
    } catch (err: any) {
      console.error('Text parsing error:', err);
      setErrorMessage(err.message || 'Gagal memproses teks.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-16 flex flex-col items-center">
      {/* Top Badge */}
      <div className="mb-4">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold tracking-wider uppercase shadow-2xs">
          FORMSMART TOOLS
        </span>
      </div>

      {/* Main Logo Icon with Blue Glow */}
      <div className="relative mb-4 flex items-center justify-center">
        <div className="absolute -inset-2 bg-blue-400/20 rounded-2xl blur-xl opacity-60" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 border border-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
          <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>

      {/* Main Title & Description */}
      <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 text-center tracking-tight mb-2.5">
        Form<span className="text-blue-600">Smart</span> <span className="text-xl sm:text-3xl font-bold text-slate-600">by Hamdani</span>
      </h1>
      <p className="text-slate-600 max-w-2xl text-center text-sm sm:text-base leading-relaxed mb-6">
        Ubah dokumen bank soal Word (.docx) Anda menjadi formulir Google Form otomatis.
      </p>

      {/* Quick Load Sample Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        <span className="text-xs text-slate-500 mr-1 flex items-center font-medium">
          <BookOpen className="w-3.5 h-3.5 mr-1 text-blue-600" /> Coba Contoh Cepat:
        </span>
        <button
          onClick={() => onDataLoaded(SAMPLE_FORMS.matematika)}
          className="text-xs bg-blue-50/90 hover:bg-blue-100 text-blue-700 font-bold px-3 py-1.5 rounded-xl border border-blue-200 transition shadow-2xs flex items-center space-x-1 cursor-pointer"
        >
          <span>📐 Matematika &amp; Sains (5 Soal)</span>
        </button>
        <button
          onClick={() => onDataLoaded(SAMPLE_FORMS.biologi)}
          className="text-xs bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 px-3 py-1.5 rounded-xl border border-slate-200 transition shadow-2xs flex items-center space-x-1 cursor-pointer"
        >
          <span>🧬 Biologi SMA (5 Soal)</span>
        </button>
        <button
          onClick={() => onDataLoaded(SAMPLE_FORMS.informatika)}
          className="text-xs bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 px-3 py-1.5 rounded-xl border border-slate-200 transition shadow-2xs flex items-center space-x-1 cursor-pointer"
        >
          <span>💻 Informatika (4 Soal)</span>
        </button>
      </div>

      {/* Input Mode Selector Tabs */}
      <div className="flex items-center space-x-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 mb-6">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'upload'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Upload Word (.docx)</span>
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'ai'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Wand2 className="w-4 h-4" />
          <span>Generate Otomatis AI</span>
        </button>
        <button
          onClick={() => setActiveTab('paste')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            activeTab === 'paste'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ClipboardPaste className="w-4 h-4" />
          <span>Tempel Teks Manual</span>
        </button>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="w-full mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-red-800">Perhatian</p>
            <p>{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-red-600 hover:text-red-800 text-sm font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* TAB 1: UPLOAD WORD (.DOCX) - Clean White & Blue */}
      {activeTab === 'upload' && (
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
          {/* Subtle blue corner glow */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

          {/* Upload Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full border-2 border-dashed rounded-2xl py-12 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ${
              isDragging
                ? 'border-blue-500 bg-blue-50/60 scale-[1.01]'
                : 'border-slate-300 hover:border-blue-500 bg-slate-50/60 hover:bg-blue-50/30'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              accept=".docx"
              className="hidden"
            />

            {/* Blue Tray Upload Icon */}
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-5 group-hover:scale-110 transition shadow-2xs">
              <Upload className="w-8 h-8 text-blue-600" />
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-1.5">
              Tarik &amp; Lepas File Soal Word (.docx)
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm mb-4">
              atau klik untuk menelusuri dari komputer Anda
            </p>

            {/* Format Badge */}
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs mb-6 font-medium">
              Hanya mendukung format .docx
            </div>

            {/* Download Template Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                downloadSampleBankSoalDocx();
              }}
              className="flex items-center space-x-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-700 bg-white hover:bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-300 transition shadow-xs active:scale-95"
            >
              <Download className="w-4 h-4 text-blue-600" />
              <span>Unduh Contoh Template Soal (.docx)</span>
            </button>
          </div>

          {isProcessing && (
            <div className="mt-6 flex items-center justify-center space-x-2 text-sm text-blue-600 font-semibold">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Mengekstrak dan memproses struktur soal...</span>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: AI QUESTION GENERATOR (Gemini) */}
      {activeTab === 'ai' && (
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-lg">
          <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
              <Wand2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Generator Soal Berbasis AI (Gemini 3.8)</h3>
              <p className="text-xs text-slate-500">
                Susun soal ujian otomatis lengkap dengan kunci jawaban, opsi, dan pembahasan mendalam.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Topik / Materi Pokok <span className="text-blue-600">*</span>
              </label>
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Contoh: Termodinamika, Hukum Newton, Aljabar Linear"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Mata Pelajaran (Opsional)
              </label>
              <input
                type="text"
                value={aiSubject}
                onChange={(e) => setAiSubject(e.target.value)}
                placeholder="Contoh: Fisika, Matematika, Biologi, Sejarah"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tingkat / Jenjang
              </label>
              <select
                value={aiGrade}
                onChange={(e) => setAiGrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="SD Kelas 4-6">SD (Kelas 4-6)</option>
                <option value="SMP Kelas 7-9">SMP (Kelas 7-9)</option>
                <option value="SMA Kelas 10-12">SMA / SMK (Kelas 10-12)</option>
                <option value="Perguruan Tinggi / Umum">Kuliah / Umum</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Jumlah Soal
              </label>
              <select
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value={3}>3 Soal (Kilat)</option>
                <option value={5}>5 Soal (Standar)</option>
                <option value={10}>10 Soal (Lengkap)</option>
                <option value={15}>15 Soal</option>
                <option value={20}>20 Soal</option>
                <option value={30}>30 Soal</option>
                <option value={40}>40 Soal (Ujian Sekolah / PAT)</option>
                <option value={50}>50 Soal (Ujian Penuh / Tryout)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tingkat Kesulitan
              </label>
              <select
                value={aiDifficulty}
                onChange={(e) => setAiDifficulty(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="Mudah">Mudah (Dasar)</option>
                <option value="Sedang">Sedang (Standar)</option>
                <option value="Tinggi / HOTS">Sulit (HOTS/Analisis)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tipe Soal
              </label>
              <select
                value={aiType}
                onChange={(e) => setAiType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="RADIO">Pilihan Ganda (A-E)</option>
                <option value="CHECKBOX">Kotak Centang (Multi)</option>
                <option value="SHORT_ANSWER">Isian Singkat</option>
                <option value="PARAGRAPH">Uraian / Essay</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Materi Acuan / Teks Bacaan (Opsional)
            </label>
            <textarea
              rows={3}
              value={aiContext}
              onChange={(e) => setAiContext(e.target.value)}
              placeholder="Tempelkan ringkasan artikel, modul, atau paragraf bacaan jika ingin soal dibuat spesifik dari materi ini..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 resize-none"
            />
          </div>

          <button
            onClick={handleGenerateAI}
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 shadow-md shadow-blue-500/25 transition active:scale-[0.99] disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>AI sedang menyusun {aiCount} butir soal...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-blue-200" />
                <span>Generate Soal dengan AI Sekarang</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      )}

      {/* TAB 3: PASTE TEXT MANUAL */}
      {activeTab === 'paste' && (
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-lg">
          <div className="flex items-center space-x-3 mb-4 pb-4 border-b border-slate-100">
            <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
              <ClipboardPaste className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Tempel Format Teks Soal</h3>
              <p className="text-xs text-slate-500">
                Tempel teks soal dengan format: 1. Pertanyaan... A. Pilihan 1... B. Pilihan 2... Kunci: B
              </p>
            </div>
          </div>

          <textarea
            rows={8}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder={`1. Apa ibukota negara Indonesia saat ini?\nA. Bandung\nB. Surabaya\nC. Jakarta\nD. Medan\nKunci: C\nPembahasan: Jakarta adalah ibukota saat ini.\n\n2. Lambang unsur kimia air adalah...\nA. H2O\nB. CO2\nC. NaCl\nD. O2\nKunci: A`}
            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs sm:text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-blue-600 resize-y mb-4"
          />

          <button
            onClick={handleParseText}
            disabled={isProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 shadow-md shadow-blue-500/25 transition active:scale-[0.99] disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Mengekstrak dan menstrukturkan soal...</span>
              </>
            ) : (
              <>
                <FileText className="w-5 h-5 text-blue-200" />
                <span>Ekstrak &amp; Lanjut ke Edit Kunci</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Guide Card below - Clean Blue and White */}
      <div className="w-full mt-8 bg-blue-50/70 border border-blue-200/90 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex items-center space-x-2.5 mb-2">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <h4 className="font-bold text-blue-900 text-sm sm:text-base">
            Panduan Ringkas Soal Bergambar
          </h4>
        </div>

        <p className="text-slate-600 text-xs sm:text-sm mb-4">
          Jika bank soal Word memuat gambar, siapkan gambar dalam 3 langkah mudah:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-2xs space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">1</span>
              <p className="font-bold text-slate-900">Ekstrak Gambar</p>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Ubah ekstensi salinan file <code className="text-blue-700 font-mono">.docx</code> menjadi <code className="text-blue-700 font-mono">.zip</code>, lalu buka folder <code className="text-slate-700 font-mono">word/media</code>.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-2xs space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">2</span>
              <p className="font-bold text-slate-900">Beri Nama Nomor Soal</p>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Beri nama file gambar sesuai nomor soalnya (contoh: <code className="text-slate-700 font-mono">5.jpg</code> atau <code className="text-slate-700 font-mono">5.png</code> untuk soal nomor 5).
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-2xs space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">3</span>
              <p className="font-bold text-slate-900">Unggah &amp; Salin Link Drive</p>
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Unggah file gambar ke Google Drive, bagikan folder dengan akses <i>Siapa saja yang memiliki link</i>, lalu tempelkan link tersebut di langkah <b>Edit &amp; Kunci</b>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
