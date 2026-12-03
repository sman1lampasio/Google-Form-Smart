import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  QrCode,
  Users,
  MessageCircle,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { FormDataState } from '../types/form';
import { getPublicShareUrl } from '../utils/url';

interface ShareTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: FormDataState;
}

export const ShareTeacherModal: React.FC<ShareTeacherModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'link' | 'guide'>('link');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const webAppUrl = getPublicShareUrl();

  const shareText = `Halo Bapak/Ibu Guru, berikut aplikasi FormSmart by Hamdani yang bisa digunakan langsung untuk membuat soal Google Form otomatis dari dokumen Word & AI langsung ke Google Drive:\n\n${webAppUrl}\n\nSangat praktis untuk asesmen sumatif, ulangan harian, dan kuis sekolah!`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(webAppUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center space-x-2">
                <span>Bagikan Aplikasi Web ke Rekan Guru</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
                  MGMP / KKG
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                FormSmart by Hamdani &bull; Bagikan link langsung via WhatsApp atau QR Code.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-5">
          <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('link')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'link'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span>Link Web Publik</span>
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Panduan Guru</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-6">
          {/* TAB 1: SHARE PUBLIC WEB APP LINK */}
          {activeTab === 'link' && (
            <div className="space-y-6">
              {/* Link Box */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                    <Share2 className="w-4 h-4 text-blue-600" />
                    <span>Link Web App Publik Resmi (Siap Dibagikan):</span>
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
                    Akses Publik Aktif
                  </span>
                </div>

                <div className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-300 shadow-2xs">
                  <input
                    type="text"
                    readOnly
                    value={webAppUrl}
                    className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 font-mono focus:outline-none select-all px-2"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center space-x-1 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg transition active:scale-95 shadow-xs cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Tersalin!' : 'Salin Link'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Tautan di atas adalah link aplikasi web yang dapat dibuka langsung oleh guru lain tanpa perlu konfigurasi atau izin akun tambahan.
                </p>
              </div>

              {/* Share via WhatsApp */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="text-sm font-bold text-emerald-950 flex items-center justify-center sm:justify-start space-x-1.5">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Kirim ke WhatsApp Grup Guru / MGMP</span>
                  </h4>
                  <p className="text-xs text-emerald-800/80 leading-relaxed max-w-md">
                    Bagikan teks ajakan resmi beserta link aplikasi langsung ke grup guru dengan satu klik.
                  </p>
                </div>
                <button
                  onClick={handleShareWhatsApp}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex-shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim ke WhatsApp</span>
                </button>
              </div>

              {/* QR Code for Projector / MGMP */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5">
                <div className="w-32 h-32 bg-white p-2 rounded-xl border border-slate-300 shadow-2xs flex-shrink-0 flex items-center justify-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                      webAppUrl
                    )}`}
                    alt="QR Code Aplikasi Web"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-center sm:text-left space-y-1.5">
                  <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-center sm:justify-start space-x-1.5">
                    <QrCode className="w-4 h-4 text-blue-600" />
                    <span>Scan QR Code untuk Guru di Ruang Guru:</span>
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tampilkan kode QR ini di layar proyektor ruang guru atau bagikan saat pelatihan MGMP agar guru-guru lain bisa langsung membuka aplikasi di ponsel atau laptop masing-masing.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GUIDES FOR TEACHERS */}
          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs text-slate-700">
              <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Keunggulan untuk Guru &amp; Kurikulum Merdeka</span>
                </h4>
                <ul className="space-y-2 list-disc list-inside leading-relaxed text-slate-600">
                  <li>
                    <strong className="text-slate-900">100% Gratis &amp; Tanpa Batas:</strong> Tidak ada batasan jumlah soal atau formulir yang dibuat.
                  </li>
                  <li>
                    <strong className="text-slate-900">Otomatisasi Penilaian (Kuis):</strong> Mengatur kunci jawaban dan pembobotan poin secara instan sehingga guru tidak perlu menginput satu per satu di Google Form.
                  </li>
                  <li>
                    <strong className="text-slate-900">Privasi Terjamin:</strong> Soal diproses secara aman langsung ke Google Drive guru pemilik akun.
                  </li>
                  <li>
                    <strong className="text-slate-900">Format Rumus Matematika:</strong> Dilengkapi fitur otomatisasi rumus matematika (pangkat, pecahan, akar) yang rapi di Google Form.
                  </li>
                  <li>
                    <strong className="text-slate-900">Format Gambar:</strong> Mendukung gambar soal dengan menyalin tautan folder Google Drive sesuai panduan persiapan soal.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex justify-end bg-white">
          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition shadow-2xs cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
