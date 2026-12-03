import React, { useState } from 'react';
import {
  FormDataState,
  QuestionItem,
  QuestionType,
  ThemeConfig,
} from '../types/form';
import {
  Plus,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  Palette,
  Eye,
  Edit3,
  Award,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon,
  HelpCircle,
  Wand2,
  Shuffle,
  Calculator,
  Check,
} from 'lucide-react';
import { ThemeModal } from './ThemeModal';
import { GoogleFormPreview } from './GoogleFormPreview';
import { formatMathForGoogleForms, sanitizeQuestionsMath } from '../utils/mathFormatter';

interface Step2EditorProps {
  formData: FormDataState;
  onUpdateFormData: (updated: FormDataState) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step2Editor: React.FC<Step2EditorProps> = ({
  formData,
  onUpdateFormData,
  onNext,
  onBack,
}) => {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isAiGeneratingMore, setIsAiGeneratingMore] = useState(false);
  const [mathCleanedNotice, setMathCleanedNotice] = useState(false);
  const [copiedSymbol, setCopiedSymbol] = useState<string | null>(null);
  const [showMathToolbar, setShowMathToolbar] = useState(false);

  const totalPoints = formData.questions.reduce((sum, q) => sum + (q.points || 0), 0);

  // Auto clean and format math symbols in all questions
  const handleFormatMath = () => {
    const sanitized = sanitizeQuestionsMath(formData.questions);
    const cleanTitle = formatMathForGoogleForms(formData.title);
    const cleanDesc = formatMathForGoogleForms(formData.description);
    onUpdateFormData({
      ...formData,
      title: cleanTitle,
      description: cleanDesc,
      questions: sanitized,
    });
    setMathCleanedNotice(true);
    setTimeout(() => setMathCleanedNotice(false), 3000);
  };

  const handleCopySymbol = (sym: string) => {
    navigator.clipboard.writeText(sym);
    setCopiedSymbol(sym);
    setTimeout(() => setCopiedSymbol(null), 1500);
  };

  // Update Form Metadata
  const updateTitle = (title: string) => {
    onUpdateFormData({ ...formData, title });
  };

  const updateDescription = (description: string) => {
    onUpdateFormData({ ...formData, description });
  };

  // Update specific question
  const updateQuestion = (index: number, updatedFields: Partial<QuestionItem>) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[index] = { ...updatedQuestions[index], ...updatedFields };
    onUpdateFormData({ ...formData, questions: updatedQuestions });
  };

  // Add new blank question
  const handleAddQuestion = () => {
    const newQuestion: QuestionItem = {
      id: 'q_' + Math.random().toString(36).substring(2, 9),
      title: 'Pertanyaan baru...',
      type: 'RADIO',
      options: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
      correctAnswer: 'Pilihan A',
      points: formData.theme.defaultPoints || 10,
      explanation: '',
      required: true,
    };
    onUpdateFormData({
      ...formData,
      questions: [...formData.questions, newQuestion],
    });
  };

  // Duplicate question
  const handleDuplicate = (index: number) => {
    const target = formData.questions[index];
    const duplicated: QuestionItem = {
      ...target,
      id: 'q_' + Math.random().toString(36).substring(2, 9),
      title: target.title + ' (Salinan)',
    };
    const updated = [...formData.questions];
    updated.splice(index + 1, 0, duplicated);
    onUpdateFormData({ ...formData, questions: updated });
  };

  // Delete question
  const handleDelete = (index: number) => {
    if (formData.questions.length <= 1) {
      alert('Formulir harus memiliki minimal 1 soal.');
      return;
    }
    const updated = formData.questions.filter((_, i) => i !== index);
    onUpdateFormData({ ...formData, questions: updated });
  };

  // Move question position
  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= formData.questions.length) return;
    const updated = [...formData.questions];
    const [movedItem] = updated.splice(index, 1);
    updated.splice(targetIdx, 0, movedItem);
    onUpdateFormData({ ...formData, questions: updated });
  };

  // Add Option to a question
  const handleAddOption = (qIndex: number) => {
    const q = formData.questions[qIndex];
    const newOpt = `Pilihan ${String.fromCharCode(65 + q.options.length)}`;
    updateQuestion(qIndex, { options: [...q.options, newOpt] });
  };

  // Remove Option
  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    const q = formData.questions[qIndex];
    if (q.options.length <= 2) {
      alert('Soal pilihan minimal memiliki 2 opsi jawaban.');
      return;
    }
    const removedOpt = q.options[optIndex];
    const updatedOpts = q.options.filter((_, i) => i !== optIndex);
    let newCorrect = q.correctAnswer;
    if (newCorrect === removedOpt) {
      newCorrect = updatedOpts[0] || '';
    }
    updateQuestion(qIndex, { options: updatedOpts, correctAnswer: newCorrect });
  };

  // Update option text
  const handleOptionChange = (qIndex: number, optIndex: number, newText: string) => {
    const q = formData.questions[qIndex];
    const oldText = q.options[optIndex];
    const updatedOpts = [...q.options];
    updatedOpts[optIndex] = newText;
    let newCorrect = q.correctAnswer;
    if (newCorrect === oldText) {
      newCorrect = newText;
    }
    updateQuestion(qIndex, { options: updatedOpts, correctAnswer: newCorrect });
  };

  // Apply default points to all questions
  const applyPointsToAll = (points: number) => {
    const updatedQuestions = formData.questions.map((q) => ({
      ...q,
      points,
    }));
    onUpdateFormData({
      ...formData,
      theme: { ...formData.theme, defaultPoints: points },
      questions: updatedQuestions,
    });
  };

  // AI Generate additional questions
  const handleGenerateMoreAi = async () => {
    setIsAiGeneratingMore(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: formData.title,
          count: 3,
          difficulty: 'Sedang',
          questionType: 'RADIO',
          contextText: formData.description,
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.questions) {
        const newItems: QuestionItem[] = data.data.questions.map((q: any) => ({
          id: 'q_' + Math.random().toString(36).substring(2, 9),
          title: q.title,
          type: q.type || 'RADIO',
          options: q.options || ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'],
          correctAnswer: q.correctAnswer || (q.options ? q.options[0] : ''),
          points: q.points || 10,
          explanation: q.explanation || '',
          required: true,
        }));
        onUpdateFormData({
          ...formData,
          questions: [...formData.questions, ...newItems],
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiGeneratingMore(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-28">
      {/* Sub-header Controls Bar - Clean White & Blue */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2">
          <button
            onClick={onBack}
            className="flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Unggah Ulang</span>
          </button>
          <div className="h-4 w-px bg-slate-200" />
          <span className="text-xs text-slate-600 font-medium">
            <strong className="text-slate-900">{formData.questions.length}</strong> Soal Terdeteksi
          </span>
          {formData.theme.isQuiz && (
            <span className="text-xs text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
              Total {totalPoints} Poin
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* Format Math Button */}
          <button
            onClick={handleFormatMath}
            className="flex items-center space-x-1.5 text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 px-3 py-2 rounded-xl border border-amber-300 transition shadow-2xs cursor-pointer active:scale-95"
            title="Rapikan kode matematika, pecahan, akar, dan pangkat agar tidak berantakan di Google Form"
          >
            <Calculator className="w-4 h-4 text-amber-600" />
            <span>Rapikan Matematika</span>
          </button>

          {/* Toggle Math Symbol Palette */}
          <button
            onClick={() => setShowMathToolbar(!showMathToolbar)}
            className={`flex items-center space-x-1 text-xs font-semibold px-2.5 py-2 rounded-xl border transition shadow-2xs cursor-pointer ${
              showMathToolbar
                ? 'bg-blue-100 text-blue-800 border-blue-300'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-300'
            }`}
            title="Buka palet simbol matematika cepat (pangkat, akar, pecahan, yunani)"
          >
            <span className="font-mono font-bold">x²±√</span>
          </button>

          {/* Custom Theme Button */}
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="flex items-center space-x-1.5 text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 px-3.5 py-2 rounded-xl border border-blue-200 transition shadow-2xs cursor-pointer"
          >
            <Palette className="w-4 h-4 text-blue-600" />
            <span>Kustomisasi Tema</span>
          </button>

          {/* Toggle Live Preview vs Editor */}
          <button
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`flex items-center space-x-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border transition shadow-2xs cursor-pointer ${
              isPreviewMode
                ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                : 'bg-white text-slate-700 hover:text-slate-900 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {isPreviewMode ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{isPreviewMode ? 'Kembali ke Editor' : 'Pratinjau Google Form'}</span>
          </button>
        </div>
      </div>

      {/* Success Notification for Math Formatting */}
      {mathCleanedNotice && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center space-x-2 text-xs text-emerald-900 animate-in fade-in duration-200 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            <strong>Simbol Matematika Berhasil Dirapikan:</strong> Semua rumus, pecahan (½), akar (√), pangkat (x²), dan simbol telah dikonversi ke format Unicode standar Google Form!
          </span>
        </div>
      )}

      {/* Math Quick Insert Palette */}
      {showMathToolbar && (
        <div className="mb-6 p-4 bg-white border border-blue-200 rounded-2xl shadow-sm space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
              <Calculator className="w-4 h-4 text-blue-600" />
              <span>Palet Simbol Matematika Cepat (Klik untuk Salin):</span>
            </span>
            <span className="text-[11px] text-blue-600 font-semibold">
              {copiedSymbol ? `✓ Berhasil disalin: ${copiedSymbol}` : 'Klik simbol untuk menyalin ke clipboard'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-bold text-slate-400 mr-1">Pangkat:</span>
            {['²', '³', '⁴', '⁵', 'ⁿ', '⁺', '⁻¹'].map((sym) => (
              <button
                key={sym}
                onClick={() => handleCopySymbol(sym)}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-slate-800 font-bold transition active:scale-90 cursor-pointer"
                title={`Salin ${sym}`}
              >
                {sym}
              </button>
            ))}

            <span className="text-[11px] font-bold text-slate-400 ml-2 mr-1">Indeks:</span>
            {['₁', '₂', '₃', '₄', 'ₙ', 'ₓ'].map((sym) => (
              <button
                key={sym}
                onClick={() => handleCopySymbol(sym)}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-slate-800 font-bold transition active:scale-90 cursor-pointer"
                title={`Salin ${sym}`}
              >
                {sym}
              </button>
            ))}

            <span className="text-[11px] font-bold text-slate-400 ml-2 mr-1">Operasi:</span>
            {['½', '⅓', '¼', '¾', '×', '÷', '±', '√', '°', '·', '≈', '≠', '≤', '≥'].map((sym) => (
              <button
                key={sym}
                onClick={() => handleCopySymbol(sym)}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-slate-800 font-bold transition active:scale-90 cursor-pointer"
                title={`Salin ${sym}`}
              >
                {sym}
              </button>
            ))}

            <span className="text-[11px] font-bold text-slate-400 ml-2 mr-1">Simbol:</span>
            {['π', 'θ', 'α', 'β', 'γ', 'Δ', '∫', '∑', '∞', '→', '⇒', '∠', '△'].map((sym) => (
              <button
                key={sym}
                onClick={() => handleCopySymbol(sym)}
                className="w-7 h-7 flex items-center justify-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 rounded-lg text-slate-800 font-bold transition active:scale-90 cursor-pointer"
                title={`Salin ${sym}`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* RENDER EITHER LIVE PREVIEW OR INTERACTIVE EDITOR */}
      {isPreviewMode ? (
        <GoogleFormPreview formData={formData} />
      ) : (
        <div className="space-y-6">
          {/* Form Header Card */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            {/* Top Accent line with Primary Color */}
            <div
              className="absolute top-0 left-0 right-0 h-2"
              style={{ backgroundColor: formData.theme.primaryColor || '#2563eb' }}
            />

            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Judul Formulir Google Form
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateTitle(e.target.value)}
                  placeholder="Masukkan judul formulir ujian / kuis..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-lg sm:text-xl font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 transition"
                  style={{ fontFamily: formData.theme.headerFont }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Deskripsi &amp; Petunjuk Pengerjaan
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => updateDescription(e.target.value)}
                  placeholder="Petunjuk: Pilihlah salah satu jawaban yang paling tepat..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600 transition resize-y"
                />
              </div>
            </div>
          </div>

          {/* Question List */}
          <div className="space-y-4">
            {formData.questions.map((q, qIndex) => {
              return (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs hover:border-blue-300 transition relative group"
                >
                  {/* Top Bar of Question Card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                    <div className="flex items-center space-x-2">
                      <span className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs flex items-center justify-center">
                        {qIndex + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-700">
                        Nomor Soal {qIndex + 1}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Question Type Selector */}
                      <select
                        value={q.type}
                        onChange={(e) =>
                          updateQuestion(qIndex, { type: e.target.value as QuestionType })
                        }
                        className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:border-blue-600"
                      >
                        <option value="RADIO">Pilihan Ganda</option>
                        <option value="CHECKBOX">Kotak Centang</option>
                        <option value="DROP_DOWN">Dropdown</option>
                        <option value="SHORT_ANSWER">Isian Singkat</option>
                        <option value="PARAGRAPH">Uraian / Essay</option>
                      </select>

                      {/* Points input */}
                      {formData.theme.isQuiz && (
                        <div className="flex items-center space-x-1 bg-slate-50 border border-slate-300 rounded-lg px-2 py-0.5">
                          <Award className="w-3.5 h-3.5 text-amber-500" />
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={q.points || 0}
                            onChange={(e) =>
                              updateQuestion(qIndex, { points: Number(e.target.value) })
                            }
                            className="w-10 bg-transparent text-xs text-slate-900 text-center font-bold focus:outline-none"
                            title="Bobot Poin Soal"
                          />
                          <span className="text-[10px] text-slate-500 font-medium">pts</span>
                        </div>
                      )}

                      {/* Reorder up/down */}
                      <button
                        onClick={() => handleMove(qIndex, 'up')}
                        disabled={qIndex === 0}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 rounded hover:bg-slate-100"
                        title="Geser ke Atas"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMove(qIndex, 'down')}
                        disabled={qIndex === formData.questions.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30 rounded hover:bg-slate-100"
                        title="Geser ke Bawah"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      {/* Duplicate */}
                      <button
                        onClick={() => handleDuplicate(qIndex)}
                        className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100"
                        title="Duplikat Soal"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(qIndex)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100"
                        title="Hapus Soal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Question Title Textarea */}
                  <div className="mb-4">
                    <textarea
                      rows={2}
                      value={q.title}
                      onChange={(e) => updateQuestion(qIndex, { title: e.target.value })}
                      placeholder="Tuliskan teks pertanyaan soal di sini..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600 transition resize-y"
                    />
                  </div>

                  {/* Image attachment URL (Supports Google Drive Images) */}
                  <div className="mb-4 flex items-center space-x-2">
                    <ImageIcon className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={q.imageUrl || ''}
                      onChange={(e) => updateQuestion(qIndex, { imageUrl: e.target.value })}
                      placeholder="URL Gambar / Link Gambar Google Drive (Opsional)"
                      className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                    {q.imageUrl && (
                      <span className="text-[10px] text-emerald-600 font-bold">Gambar terpasang</span>
                    )}
                  </div>

                  {/* Options (for RADIO, CHECKBOX, DROP_DOWN) */}
                  {(q.type === 'RADIO' || q.type === 'CHECKBOX' || q.type === 'DROP_DOWN') && (
                    <div className="space-y-2.5 mb-4 pl-1 sm:pl-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium mb-1">
                        <span>Pilihan Jawaban &amp; Tandai Kunci Jawaban Benar:</span>
                        <span className="text-emerald-700 font-semibold text-[10px]">
                          Klik lingkaran huruf untuk menandai kunci
                        </span>
                      </div>

                      {q.options.map((opt, optIndex) => {
                        const letter = String.fromCharCode(65 + optIndex);
                        const isCorrect = opt === q.correctAnswer;

                        return (
                          <div
                            key={optIndex}
                            className={`flex items-center space-x-2.5 p-1.5 rounded-xl border transition ${
                              isCorrect
                                ? 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium'
                                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                            }`}
                          >
                            {/* Radio selector for Correct Answer */}
                            <button
                              type="button"
                              onClick={() => updateQuestion(qIndex, { correctAnswer: opt })}
                              className={`w-6 h-6 rounded-full flex items-center justify-center transition flex-shrink-0 ${
                                isCorrect
                                  ? 'bg-emerald-600 text-white shadow-2xs ring-2 ring-emerald-200'
                                  : 'border-2 border-slate-300 hover:border-emerald-500 bg-white'
                              }`}
                              title="Tandai sebagai Kunci Jawaban Benar"
                            >
                              {isCorrect ? (
                                <CheckCircle2 className="w-4 h-4 text-white" />
                              ) : (
                                <span className="text-[10px] font-bold text-slate-600">{letter}</span>
                              )}
                            </button>

                            {/* Option text input */}
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                handleOptionChange(qIndex, optIndex, e.target.value)
                              }
                              className={`flex-1 bg-transparent px-2 py-1 text-xs sm:text-sm text-slate-900 focus:outline-none ${
                                isCorrect ? 'font-bold text-emerald-900' : ''
                              }`}
                              placeholder={`Opsi ${letter}...`}
                            />

                            {/* Correct Badge */}
                            {isCorrect && (
                              <span className="hidden sm:inline-block text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded uppercase tracking-wider">
                                Kunci
                              </span>
                            )}

                            {/* Remove Option Button */}
                            <button
                              type="button"
                              onClick={() => handleRemoveOption(qIndex, optIndex)}
                              className="text-slate-400 hover:text-red-600 p-1 rounded"
                              title="Hapus Opsi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}

                      {/* Add Option Button */}
                      <button
                        type="button"
                        onClick={() => handleAddOption(qIndex)}
                        className="flex items-center space-x-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold px-2 py-1 mt-2 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Opsi Jawaban</span>
                      </button>
                    </div>
                  )}

                  {/* Short Answer / Paragraph placeholder */}
                  {q.type === 'SHORT_ANSWER' && (
                    <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Kunci Jawaban Teks (Opsional):
                      </label>
                      <input
                        type="text"
                        value={q.correctAnswer}
                        onChange={(e) => updateQuestion(qIndex, { correctAnswer: e.target.value })}
                        placeholder="Contoh kata kunci jawaban yang tepat..."
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  )}

                  {/* Explanation / Pembahasan */}
                  <div className="pt-3 border-t border-slate-100">
                    <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                      <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                      <span>Pembahasan / Penjelasan Jawaban (Akan muncul di Google Form):</span>
                    </label>
                    <input
                      type="text"
                      value={q.explanation || ''}
                      onChange={(e) => updateQuestion(qIndex, { explanation: e.target.value })}
                      placeholder="Tuliskan alasan/pembahasan mengapa jawaban tersebut benar..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {/* Bottom Card Controls: Wajib diisi switch */}
                  <div className="mt-3 flex items-center justify-end space-x-2">
                    <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={q.required}
                        onChange={(e) => updateQuestion(qIndex, { required: e.target.checked })}
                        className="w-4 h-4 rounded accent-blue-600"
                      />
                      <span className="font-medium">Wajib diisi</span>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Question Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={handleAddQuestion}
              className="flex items-center space-x-2 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2.5 rounded-xl border border-slate-300 transition active:scale-95 text-xs sm:text-sm font-bold shadow-2xs"
            >
              <Plus className="w-4 h-4 text-blue-600" />
              <span>Tambah Soal Baru Manual</span>
            </button>

            <button
              onClick={handleGenerateMoreAi}
              disabled={isAiGeneratingMore}
              className="flex items-center space-x-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 rounded-xl border border-blue-200 transition active:scale-95 text-xs sm:text-sm font-bold shadow-2xs disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-blue-600 animate-spin" />
              <span>
                {isAiGeneratingMore ? 'AI sedang membuat...' : '+ Tambah 3 Soal dengan AI'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom Action Bar - Clean White & Blue */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 py-3.5 px-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-xl hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Upload</span>
          </button>

          <div className="flex items-center space-x-3">
            <span className="hidden sm:inline text-xs font-semibold text-slate-500">
              {formData.questions.length} Soal Siap Dipublikasikan
            </span>
            <button
              onClick={onNext}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md shadow-blue-500/25 transition active:scale-95"
            >
              <span>Lanjut ke Publikasi &amp; Salin Script</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Theme Modal */}
      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        theme={formData.theme}
        onChangeTheme={(theme: ThemeConfig) => onUpdateFormData({ ...formData, theme })}
        onApplyPointsToAll={applyPointsToAll}
      />
    </div>
  );
};
