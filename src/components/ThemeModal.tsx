import React from 'react';
import { X, Palette, Image as ImageIcon, Type, Award, Check, Shuffle, CheckCircle2 } from 'lucide-react';
import { ThemeConfig } from '../types/form';
import { THEME_PRESETS, BANNER_PRESETS } from '../data/sampleQuestions';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onChangeTheme: (updated: ThemeConfig) => void;
  onApplyPointsToAll: (points: number) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  theme,
  onChangeTheme,
  onApplyPointsToAll,
}) => {
  if (!isOpen) return null;

  const handleSelectPreset = (presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChangeTheme({
      ...theme,
      presetId: preset.id,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
      backgroundColor: preset.backgroundColor,
      headerBannerUrl: preset.headerBannerUrl || theme.headerBannerUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Kustomisasi Tema Formulir</h3>
              <p className="text-xs text-slate-500">
                Sesuaikan warna, header banner, tipografi, dan mode kuis agar formulir tampak profesional.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 p-2 rounded-xl hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-7">
          {/* 1. Theme Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Palette className="w-4 h-4 text-blue-600" />
              <span>Pilihan Palet Warna Tema</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {THEME_PRESETS.map((preset) => {
                const isSelected = theme.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/80 shadow-xs ring-2 ring-blue-200'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex space-x-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.primaryColor }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.accentColor }}
                        />
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                    </div>
                    <span className="text-xs font-bold text-slate-800">{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Custom Primary Color & Background */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Warna Utama (Primary Color)
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) =>
                    onChangeTheme({ ...theme, primaryColor: e.target.value, presetId: 'custom' })
                  }
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={theme.primaryColor}
                  onChange={(e) =>
                    onChangeTheme({ ...theme, primaryColor: e.target.value, presetId: 'custom' })
                  }
                  className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 uppercase font-mono w-28"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Warna Latar Formulir
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) =>
                    onChangeTheme({ ...theme, backgroundColor: e.target.value, presetId: 'custom' })
                  }
                  className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={theme.backgroundColor}
                  onChange={(e) =>
                    onChangeTheme({ ...theme, backgroundColor: e.target.value, presetId: 'custom' })
                  }
                  className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 uppercase font-mono w-28"
                />
              </div>
            </div>
          </div>

          {/* 3. Header Banner */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              <span>Gambar Header / Banner Formulir</span>
            </label>

            {/* Banner Preview */}
            {theme.headerBannerUrl ? (
              <div className="relative w-full h-28 rounded-2xl overflow-hidden mb-3 border border-slate-300 group shadow-xs">
                <img
                  src={theme.headerBannerUrl}
                  alt="Banner preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => onChangeTheme({ ...theme, headerBannerUrl: '' })}
                    className="text-xs bg-red-600 text-white font-bold px-3 py-1.5 rounded-lg shadow"
                  >
                    Hapus Banner
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full h-20 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500 mb-3 bg-slate-50">
                Belum ada banner dipilih (formulir akan menggunakan warna solid)
              </div>
            )}

            {/* Banner Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
              {BANNER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => onChangeTheme({ ...theme, headerBannerUrl: preset.url })}
                  className={`h-14 rounded-xl overflow-hidden relative border text-left transition ${
                    theme.headerBannerUrl === preset.url
                      ? 'border-blue-600 ring-2 ring-blue-300 shadow-xs'
                      : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 flex items-end p-1.5">
                    <span className="text-[10px] text-white font-bold truncate">
                      {preset.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom URL Input */}
            <input
              type="text"
              value={theme.headerBannerUrl}
              onChange={(e) => onChangeTheme({ ...theme, headerBannerUrl: e.target.value })}
              placeholder="Atau tempelkan link URL gambar custom (https://...)"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* 4. Typography */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Type className="w-4 h-4 text-blue-600" />
              <span>Gaya Tipografi Font</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5 font-medium">Font Judul Formulir</label>
                <select
                  value={theme.headerFont}
                  onChange={(e) => onChangeTheme({ ...theme, headerFont: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Clean)</option>
                  <option value="Poppins">Poppins (Friendly Geometric)</option>
                  <option value="Inter">Inter (Academic Standard)</option>
                  <option value="Playfair Display">Playfair Display (Serif Elegan)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5 font-medium">Font Teks Pertanyaan</label>
                <select
                  value={theme.bodyFont}
                  onChange={(e) => onChangeTheme({ ...theme, bodyFont: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Inter">Inter (Rapi &amp; Mudah Dibaca)</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="Poppins">Poppins</option>
                </select>
              </div>
            </div>
          </div>

          {/* 5. Assessment / Quiz Settings */}
          <div className="bg-blue-50/60 p-5 rounded-2xl border border-blue-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Mode Kuis (Penilaian Otomatis)</h4>
                  <p className="text-xs text-slate-600">
                    Aktifkan kunci jawaban dan pemberian poin otomatis pada Google Form.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={theme.isQuiz}
                onChange={(e) => onChangeTheme({ ...theme, isQuiz: e.target.checked })}
                className="w-5 h-5 rounded accent-blue-600 cursor-pointer"
              />
            </div>

            {theme.isQuiz && (
              <div className="pt-3 border-t border-blue-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-700">Poin Default Per Soal:</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={theme.defaultPoints}
                    onChange={(e) =>
                      onChangeTheme({ ...theme, defaultPoints: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-16 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 text-center font-bold"
                  />
                  <button
                    onClick={() => onApplyPointsToAll(theme.defaultPoints)}
                    className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-semibold px-3 py-1 rounded-lg border border-slate-300 transition shadow-2xs"
                  >
                    Terapkan ke Semua Soal
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="shuffleOpt"
                    checked={theme.shuffleOptions}
                    onChange={(e) => onChangeTheme({ ...theme, shuffleOptions: e.target.checked })}
                    className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                  />
                  <label htmlFor="shuffleOpt" className="text-xs font-medium text-slate-700 flex items-center space-x-1 cursor-pointer">
                    <Shuffle className="w-3.5 h-3.5 text-slate-500" />
                    <span>Acak Opsi Pilihan</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex justify-end bg-white">
          <button
            onClick={onClose}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan &amp; Terapkan Tema</span>
          </button>
        </div>
      </div>
    </div>
  );
};
