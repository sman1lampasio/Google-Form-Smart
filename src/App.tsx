import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { FormDataState } from './types/form';
import { DEFAULT_THEME, SAMPLE_FORMS } from './data/sampleQuestions';
import { initAuth, googleSignIn, logout } from './services/auth';
import { Navbar } from './components/Navbar';
import { StepNavigation } from './components/StepNavigation';
import { Step1Upload } from './components/Step1Upload';
import { Step2Editor } from './components/Step2Editor';
import { Step3Publish } from './components/Step3Publish';
import { ShareTeacherModal } from './components/ShareTeacherModal';

export default function App() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState<FormDataState>({
    title: 'Bank Soal Ujian',
    description: 'Pilihlah salah satu jawaban yang paling tepat.',
    questions: [],
    theme: { ...DEFAULT_THEME },
  });

  // Google Auth state (managed in-memory)
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  useEffect(() => {
    // Initialize Google Firebase Auth listener
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
      }
    } catch (err) {
      console.error('Login error:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
  };

  const handleDataLoaded = (loadedData: FormDataState) => {
    setFormData(loadedData);
    setCurrentStep(2);
  };

  const handleReset = () => {
    if (formData.questions.length > 0) {
      const confirmReset = window.confirm(
        'Apakah Anda yakin ingin memulai formulir baru? Perubahan saat ini akan diatur ulang.'
      );
      if (!confirmReset) return;
    }
    setFormData({
      title: 'Bank Soal Ujian',
      description: 'Pilihlah salah satu jawaban yang paling tepat.',
      questions: [],
      theme: { ...DEFAULT_THEME },
    });
    setCurrentStep(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navbar */}
      <Navbar
        user={user}
        isLoggingIn={isLoggingIn}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onReset={handleReset}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        hasQuestions={formData.questions.length > 0}
      />

      {/* Stepper Navigation */}
      <StepNavigation
        currentStep={currentStep}
        onSelectStep={(step) => setCurrentStep(step)}
        canNavigateToStep2={formData.questions.length > 0}
        canNavigateToStep3={formData.questions.length > 0}
      />

      {/* Main Step Views */}
      <main className="flex-1">
        {currentStep === 1 && (
          <Step1Upload onDataLoaded={handleDataLoaded} />
        )}

        {currentStep === 2 && (
          <Step2Editor
            formData={formData}
            onUpdateFormData={setFormData}
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        )}

        {currentStep === 3 && (
          <Step3Publish
            formData={formData}
            user={user}
            accessToken={accessToken}
            onLogin={handleLogin}
            onBack={() => setCurrentStep(2)}
          />
        )}
      </main>

      {/* Share with Teachers Modal */}
      <ShareTeacherModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        formData={formData}
      />

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 py-6 text-center text-xs text-slate-500 bg-white">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 FormSmart by Hamdani. 100% Privat &amp; Diproses secara aman.</p>
          <div className="flex items-center space-x-4">
            <span className="text-slate-600 font-medium">Dukungan: Word (.docx), AI Gemini, Google Drive</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
