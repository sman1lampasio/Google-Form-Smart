export type QuestionType =
  | 'RADIO'        // Multiple choice (Pilihan Ganda)
  | 'CHECKBOX'     // Checkboxes (Kotak Centang)
  | 'DROP_DOWN'    // Dropdown
  | 'SHORT_ANSWER' // Jawaban Singkat
  | 'PARAGRAPH';   // Paragraf / Essay

export interface QuestionItem {
  id: string;
  title: string;
  type: QuestionType;
  options: string[];
  correctAnswer: string; // Text of the correct answer or comma-separated for checkbox
  points: number;
  explanation?: string;
  required: boolean;
  imageUrl?: string;
}

export interface ThemeConfig {
  presetId: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  headerBannerUrl: string;
  headerFont: string;
  bodyFont: string;
  isQuiz: boolean;
  defaultPoints: number;
  shuffleOptions: boolean;
  showExplanation: boolean;
}

export interface FormDataState {
  title: string;
  description: string;
  questions: QuestionItem[];
  theme: ThemeConfig;
}

export interface PublishResult {
  formId: string;
  title: string;
  editUrl: string;
  responderUrl: string;
  publishedAt: string;
}
