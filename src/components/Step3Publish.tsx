import React, { useState } from 'react';
import { FormDataState, PublishResult } from '../types/form';
import { generateAppsScript } from '../services/appsScript';
import { publishFormToGoogle } from '../services/googleForms';
import { getPublicShareUrl } from '../utils/url';
import { User } from 'firebase/auth';
import confetti from 'canvas-confetti';
import {
  Copy,
  Check,
  ExternalLink,
  Code2,
  CloudUpload,
  Sparkles,
  Download,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Share2,
  HelpCircle,
  Users,
  QrCode,
  MessageCircle,
} from 'lucide-react';

interface Step3PublishProps {
  formData: FormDataState;
  user: User | null;
  accessToken: string | null;
  onLogin: () => void;
  onBack: () => void;
}

export const Step3Publish: React.FC<Step3PublishProps> = ({
  formData,
  user,
  accessToken,
  onLogin,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'api' | 'webapp' | 'script' | 'export'>('api');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishProgress, setPublishProgress] = useState<string>('');
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const scriptCode = generateAppsScript(formData);

  const webAppShareUrl = getPublicShareUrl();

  const shareTextGuru = `Halo Bapak/Ibu Guru, berikut aplikasi FormSmart by Hamdani otomatis dari Word & AI yang bisa digunakan langsung untuk membuat kuis di Google Drive:\n\n${webAppShareUrl}`;

  // Trigger celebration confetti
  const fireConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }
  };

  // One-click Publish to Google Drive & Google Forms API
  const handleConfirmPublish = async () => {
    setShowConfirmModal(false);
    if (!accessToken) {
      onLogin();
      return;
    }

    setIsPublishing(true);
    setErrorMessage(null);
    setPublishProgress('Menghubungkan ke Google Forms API...');

    try {
      setPublishProgress('Membuat dokumen formulir baru di Google Drive...');
      await new Promise((r) => setTimeout(r, 600));

      setPublishProgress(`Menyisipkan ${formData.questions.length} butir soal, pilihan, dan kunci jawaban...`);
      const result = await publishFormToGoogle(formData, accessToken);

      setPublishResult(result);
      fireConfetti();
    } catch (err: any) {
      console.error('Publish error:', err);
      setErrorMessage(
        err.message || 'Gagal mempublikasikan ke Google Forms. Silakan gunakan metode Salin Script di bawah.'
      );
    } finally {
      setIsPublishing(false);
      setPublishProgress('');
    }
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(scriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const downloadJsonBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(formData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `${formData.title.replace(/\s+/g, '_')}_backup.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-20">
      {/* Top Navigation Back */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Edit &amp; Kunci</span>
        </button>

        <div className="text-right">
          <span className="text-xs text-slate-500">Siap Dipublikasikan: </span>
          <span className="text-xs font-bold text-slate-900">{formData.title}</span>
        </div>
      </div>

      {/* Main Container - Clean White & Blue */}
      <div className="bg-white border border-slate-200 shadow-xl rounded-3xl p-6 sm:p-10 relative overflow-hidden">
        {/* Subtle blue glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-8">
          <button
            onClick={() => setActiveTab('api')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'api'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CloudUpload className="w-4 h-4" />
            <span>Publikasi Langsung ke Google Drive</span>
          </button>

          <button
            onClick={() => setActiveTab('webapp')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'webapp'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Web App Guru (Bisa Dibagikan)</span>
          </button>

          <button
            onClick={() => setActiveTab('script')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'script'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Salin Script Soal Ini</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === 'export'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Ekspor File JSON</span>
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-red-800">Gagal Mempublikasikan</p>
              <p>{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-600 hover:text-red-800 text-sm font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* TAB 1: DIRECT GOOGLE DRIVE API PUBLISH */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            {!publishResult ? (
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center shadow-xs">
                  <CloudUpload className="w-8 h-8" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1.5">
                    Publikasikan Formulir ke Google Drive Anda
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    Aplikasi akan membuat file Google Form resmi di akun Google Drive Anda lengkap dengan seluruh {formData.questions.length} butir soal, kunci jawaban, dan skor otomatis.
                  </p>
                </div>

                {/* Google Account Status */}
                {user ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 max-w-md mx-auto flex items-center justify-between shadow-2xs">
                    <div className="flex items-center space-x-3 text-left">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt="Avatar"
                          className="w-10 h-10 rounded-full border border-blue-400"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                          {(user.displayName || user.email || 'U')[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900">
                          {user.displayName || 'Pengguna Google'}
                        </p>
                        <p className="text-[11px] text-slate-500">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-bold">
                      Akun Terhubung
                    </span>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 max-w-md mx-auto text-center space-y-3 shadow-2xs">
                    <p className="text-xs text-slate-600">
                      Anda belum menghubungkan akun Google. Silakan masuk untuk mengizinkan aplikasi membuat formulir di Drive Anda.
                    </p>
                    <button
                      onClick={onLogin}
                      className="inline-flex items-center space-x-2 text-xs font-semibold bg-white text-slate-800 hover:bg-slate-50 border border-slate-300 px-5 py-2.5 rounded-full shadow-xs transition active:scale-95 cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>Masuk dengan Google</span>
                    </button>
                  </div>
                )}

                {/* Publish Button */}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (!user || !accessToken) {
                        onLogin();
                      } else {
                        setShowConfirmModal(true);
                      }
                    }}
                    disabled={isPublishing}
                    className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-md shadow-blue-500/25 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{publishProgress || 'Memproses publikasi...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 text-blue-200" />
                        <span>Publikasikan Sekarang ke Google Form</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Success Card with Confetti & Direct Links */
              <div className="bg-emerald-50/80 border border-emerald-300 rounded-3xl p-6 sm:p-8 space-y-6 animate-in zoom-in-95 duration-300 shadow-sm">
                <div className="flex items-center space-x-3 text-emerald-800">
                  <div className="p-2.5 rounded-xl bg-emerald-100 border border-emerald-300">
                    <CheckCircle2 className="w-7 h-7 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Google Form Berhasil Dibuat!</h3>
                    <p className="text-xs text-slate-600">
                      Tersimpan secara aman di Google Drive akun Anda pada {publishResult.publishedAt}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">Judul Formulir:</span>
                    <span className="text-xs font-bold text-slate-900">{publishResult.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">ID Google Form:</span>
                    <span className="text-xs font-mono text-slate-700">{publishResult.formId}</span>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <a
                    href={publishResult.editUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 transition active:scale-95 text-xs sm:text-sm"
                  >
                    <span>Buka Google Form (Edit Mode)</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <a
                    href={publishResult.responderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center space-x-2 bg-white hover:bg-slate-50 text-slate-800 font-bold py-3 px-4 rounded-xl border border-slate-300 shadow-2xs transition active:scale-95 text-xs sm:text-sm"
                  >
                    <span>Buka Link Formulir (Untuk Siswa)</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                {/* Copy Responder Link */}
                <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200">
                  <input
                    type="text"
                    readOnly
                    value={publishResult.responderUrl}
                    className="flex-1 bg-transparent px-2 text-xs text-slate-600 select-all focus:outline-none"
                  />
                  <button
                    onClick={() => handleCopyLink(publishResult.responderUrl)}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Tersalin!' : 'Salin Link'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WEB APP GURU (BISA DIBAGIKAN) */}
        {activeTab === 'webapp' && (
          <div className="space-y-6">
            {/* Direct Web App Share Card */}
            <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                      <span>Bagikan Aplikasi Web ke Rekan Guru</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
                        Langsung Bisa Digunakan
                      </span>
                    </h3>
                    <p className="text-xs text-slate-600">
                      Rekan-rekan guru dapat langsung membuka tautan publik resmi ini di browser tanpa perlu instalasi atau registrasi tambahan.
                    </p>
                  </div>
                </div>
              </div>

              {/* URL Box */}
              <div className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-300 shadow-2xs">
                <input
                  type="text"
                  readOnly
                  value={webAppShareUrl}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 font-mono select-all focus:outline-none"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(webAppShareUrl);
                    setCopiedShareUrl(true);
                    setTimeout(() => setCopiedShareUrl(false), 2500);
                  }}
                  className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition active:scale-95 flex-shrink-0 cursor-pointer"
                >
                  {copiedShareUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedShareUrl ? 'Tersalin!' : 'Salin Tautan'}</span>
                </button>
              </div>

              {/* WhatsApp Share & Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareTextGuru)}`;
                    window.open(waUrl, '_blank');
                  }}
                  className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba59] text-gray-950 font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim ke Grup WhatsApp Guru / MGMP</span>
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(shareTextGuru);
                    setCopiedShareUrl(true);
                    setTimeout(() => setCopiedShareUrl(false), 2500);
                  }}
                  className="flex items-center justify-center space-x-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl border border-slate-300 shadow-2xs transition active:scale-95 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-blue-600" />
                  <span>Salin Format Pesan Lengkap</span>
                </button>
              </div>

              {/* QR Code Barcode */}
              <div className="pt-2 flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="w-24 h-24 bg-white rounded-lg p-1.5 flex items-center justify-center flex-shrink-0 border border-slate-200 shadow-2xs">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                      webAppShareUrl
                    )}&color=1e293b`}
                    alt="QR Code Web App"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <span className="text-xs font-bold text-slate-900 flex items-center justify-center sm:justify-start space-x-1.5">
                    <QrCode className="w-3.5 h-3.5 text-blue-600" />
                    <span>Barcode / QR Code Ruang Guru</span>
                  </span>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Tampilkan di layar proyektor saat rapat MGMP / KKG agar rekan guru bisa langsung scan dengan kamera smartphone dan menggunakannya bersama-sama.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GOOGLE APPS SCRIPT SOAL TERTENTU */}
        {activeTab === 'script' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                  <Code2 className="w-5 h-5 text-blue-600" />
                  <span>Kode Google Apps Script Otomatis</span>
                </h3>
                <p className="text-xs text-slate-600">
                  Salin script di bawah ini lalu tempelkan ke Google Apps Script untuk membuat form secara mandiri.
                </p>
              </div>

              <button
                onClick={handleCopyScript}
                className={`flex items-center space-x-2 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl transition shadow-xs active:scale-95 cursor-pointer ${
                  copiedScript
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {copiedScript ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedScript ? 'Kode Berhasil Disalin!' : 'Salin Seluruh Script'}</span>
              </button>
            </div>

            {/* Code Box */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0c0d14]">
              <div className="px-4 py-2.5 bg-[#141620] border-b border-gray-800 flex items-center justify-between text-xs text-gray-400">
                <span className="font-mono">Code.gs</span>
                <span>{formData.questions.length} Butir Soal Siap Dieksekusi</span>
              </div>
              <pre className="p-4 text-xs font-mono text-gray-300 overflow-x-auto max-h-96 leading-relaxed">
                {scriptCode}
              </pre>
            </div>

            {/* Quick Tutorial */}
            <div className="bg-blue-50/70 p-5 rounded-2xl border border-blue-200">
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>Cara Menggunakan Google Apps Script (Hanya 3 Langkah):</span>
              </h4>
              <ol className="space-y-2 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
                <li>
                  Buka tautan{' '}
                  <a
                    href="https://script.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    script.google.com
                  </a>{' '}
                  lalu klik tombol <strong className="text-slate-900">+ Proyek Baru</strong>.
                </li>
                <li>
                  Hapus semua kode bawaan di halaman tersebut, lalu <strong className="text-slate-900">tempelkan kode yang telah Anda salin</strong> di atas.
                </li>
                <li>
                  Klik tombol <strong className="text-slate-900">Simpan (Ikon Disket)</strong> kemudian klik tombol <strong className="text-blue-700">Jalankan (Run)</strong>. Berikan izin akses sekali saja, dan formulir otomatis tersimpan di Google Drive Anda!
                </li>
              </ol>
            </div>
          </div>
        )}

        {/* TAB 4: BACKUP / JSON EXPORT */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            <div className="text-center py-6 max-w-md mx-auto space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center shadow-xs">
                <Download className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Cadangkan Bank Soal</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Unduh file cadangan format JSON sehingga Anda dapat menyimpan bank soal ini di komputer Anda untuk digunakan kembali kapan saja.
              </p>
              <button
                onClick={downloadJsonBackup}
                className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh File Cadangan (.json)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Explicit User Confirmation Dialog (MANDATORY for Workspace operations) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center space-x-3 text-blue-600">
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
                <CloudUpload className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Buat Formulir di Google Drive?</h4>
                <p className="text-xs text-slate-500">Konfirmasi Pembuatan Google Form</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-2">
              <p>
                Aplikasi akan membuat satu file formulir baru berjudul:
              </p>
              <p className="font-bold text-slate-900 text-sm">
                &ldquo;{formData.title}&rdquo;
              </p>
              <p className="text-slate-600">
                Berisi <strong className="text-blue-700">{formData.questions.length} butir soal</strong> dan pengaturan kuis ke dalam Google Drive akun Anda (<span className="text-slate-900 font-semibold">{user?.email}</span>).
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 rounded-xl transition hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmPublish}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/20 transition active:scale-95 cursor-pointer"
              >
                Ya, Publikasikan ke Drive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
