import React from 'react';
import { FormDataState } from '../types/form';
import { Eye, CheckCircle2, Award, ExternalLink } from 'lucide-react';

interface GoogleFormPreviewProps {
  formData: FormDataState;
  onClosePreview?: () => void;
}

export const GoogleFormPreview: React.FC<GoogleFormPreviewProps> = ({
  formData,
  onClosePreview,
}) => {
  const { title, description, questions, theme } = formData;
  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 0), 0);

  return (
    <div className="w-full max-w-3xl mx-auto pb-12">
      {/* Top Banner Header */}
      {theme.headerBannerUrl && (
        <div className="w-full h-40 sm:h-52 rounded-t-2xl overflow-hidden shadow-md border border-b-0 border-slate-200">
          <img
            src={theme.headerBannerUrl}
            alt="Header banner"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Main Form Container - Authentic Clean Google Form Style */}
      <div
        className={`w-full rounded-b-2xl shadow-lg p-6 sm:p-8 border border-slate-200 space-y-4 ${
          !theme.headerBannerUrl ? 'rounded-t-2xl' : ''
        }`}
        style={{
          backgroundColor: '#f1f5f9',
          fontFamily: theme.bodyFont || 'Inter',
        }}
      >
        {/* Form Title & Info Card */}
        <div
          className="rounded-2xl p-6 relative border-t-8 shadow-sm bg-white border border-slate-200"
          style={{
            borderTopColor: theme.primaryColor || '#2563eb',
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight"
              style={{ fontFamily: theme.headerFont }}
            >
              {title || 'Formulir Tanpa Judul'}
            </h1>
            {theme.isQuiz && (
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                <Award className="w-3.5 h-3.5 text-blue-600" />
                <span>Total: {totalPoints} Poin</span>
              </span>
            )}
          </div>

          <p className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed mb-4">
            {description || 'Tidak ada deskripsi.'}
          </p>

          <div className="flex items-center space-x-2 text-xs text-red-600 font-medium pt-3 border-t border-slate-100">
            <span>* Menunjukkan pertanyaan yang wajib diisi</span>
          </div>
        </div>

        {/* Questions List */}
        {questions.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
            Belum ada butir soal. Silakan tambahkan soal terlebih dahulu.
          </div>
        ) : (
          questions.map((q, index) => {
            return (
              <div
                key={q.id}
                className="rounded-2xl p-6 bg-white border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition"
              >
                {/* Question Header & Points */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start space-x-2">
                    <span className="text-sm font-bold text-slate-500 mt-0.5">
                      {index + 1}.
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {q.title}
                      {q.required && <span className="text-red-500 ml-1">*</span>}
                    </h3>
                  </div>
                  {theme.isQuiz && (
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg flex-shrink-0">
                      {q.points || 0} poin
                    </span>
                  )}
                </div>

                {/* Optional Image */}
                {q.imageUrl && (
                  <div className="rounded-xl overflow-hidden max-h-64 border border-slate-200">
                    <img src={q.imageUrl} alt="Lampiran Soal" className="max-h-64 object-contain" />
                  </div>
                )}

                {/* Options Rendering */}
                {q.type === 'RADIO' && (
                  <div className="space-y-2 pl-6">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = opt === q.correctAnswer;
                      const letter = String.fromCharCode(65 + optIdx);
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center space-x-3 p-2 rounded-xl transition ${
                            isCorrect
                              ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 font-medium'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              isCorrect
                                ? 'border-emerald-600 bg-emerald-600'
                                : 'border-slate-400 bg-white'
                            }`}
                          >
                            {isCorrect && (
                              <div className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </div>
                          <span className="font-bold text-xs text-slate-500 w-4">{letter}.</span>
                          <span className="text-xs sm:text-sm flex-1">{opt}</span>
                          {isCorrect && (
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                              Kunci Jawaban
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'CHECKBOX' && (
                  <div className="space-y-2 pl-6">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = opt === q.correctAnswer;
                      const letter = String.fromCharCode(65 + optIdx);
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center space-x-3 p-2 rounded-xl transition ${
                            isCorrect
                              ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 font-medium'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 ${
                              isCorrect
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-400 bg-white'
                            }`}
                          >
                            {isCorrect && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                          </div>
                          <span className="font-bold text-xs text-slate-500 w-4">{letter}.</span>
                          <span className="text-xs sm:text-sm flex-1">{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.type === 'DROP_DOWN' && (
                  <div className="pl-6">
                    <div className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-600">
                      Pilih dari {q.options.length} opsi jawaban...
                    </div>
                  </div>
                )}

                {q.type === 'SHORT_ANSWER' && (
                  <div className="pl-6">
                    <div className="border-b border-slate-300 py-2 text-xs text-slate-500 italic">
                      Teks jawaban singkat
                    </div>
                    {q.correctAnswer && (
                      <div className="mt-2 text-xs text-emerald-700 font-semibold">
                        Kunci: <span>{q.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                )}

                {q.type === 'PARAGRAPH' && (
                  <div className="pl-6">
                    <div className="border-b border-slate-300 py-4 text-xs text-slate-500 italic">
                      Teks jawaban panjang / uraian
                    </div>
                  </div>
                )}

                {/* Explanation */}
                {q.explanation && (
                  <div className="mt-3 p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700">
                    <strong className="text-blue-900">💡 Pembahasan:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Bottom Actions of Google Form */}
        <div className="pt-2 flex items-center justify-between">
          <button
            type="button"
            className="text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl text-white shadow-xs"
            style={{ backgroundColor: theme.primaryColor || '#2563eb' }}
          >
            Kirim Formulir (Simulasi)
          </button>
          <span className="text-xs text-slate-500">
            Formulir ini dilindungi privasi FormSmart
          </span>
        </div>
      </div>
    </div>
  );
};
