import { FormDataState, ThemeConfig } from '../types/form';

export interface ThemePreset {
  id: string;
  name: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  headerBannerUrl: string;
  previewBg: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'ocean-blue',
    name: 'Biru Royal Edukasi (Default)',
    primaryColor: '#2563eb',
    accentColor: '#3b82f6',
    backgroundColor: '#ffffff',
    previewBg: 'from-blue-600 to-indigo-700',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'google-purple',
    name: 'Google Form Klasik (Ungu)',
    primaryColor: '#673ab7',
    accentColor: '#7c3aed',
    backgroundColor: '#ffffff',
    previewBg: 'from-purple-600 to-indigo-800',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'emerald-green',
    name: 'Hijau Zamrud Sains & Alam',
    primaryColor: '#059669',
    accentColor: '#10b981',
    backgroundColor: '#ffffff',
    previewBg: 'from-emerald-600 to-teal-800',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'crimson',
    name: 'Merah Modern EdTech',
    primaryColor: '#e11d48',
    accentColor: '#f43f5e',
    backgroundColor: '#ffffff',
    previewBg: 'from-rose-500 to-red-700',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'amber-sunset',
    name: 'Jingga Kreatif & Seni',
    primaryColor: '#d97706',
    accentColor: '#f59e0b',
    backgroundColor: '#ffffff',
    previewBg: 'from-amber-500 to-orange-700',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'midnight',
    name: 'Navy Slate Profesional',
    primaryColor: '#1e293b',
    accentColor: '#3b82f6',
    backgroundColor: '#ffffff',
    previewBg: 'from-slate-800 to-slate-950',
    headerBannerUrl:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
  },
];

export const BANNER_PRESETS = [
  {
    name: 'Pendidikan & Belajar Modern',
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop',
  },
  {
    name: 'Buku & Perpustakaan Kampus',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop',
  },
  {
    name: 'Laboratorium & Sains',
    url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop',
  },
  {
    name: 'Teknologi & Komputer',
    url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop',
  },
  {
    name: 'Kertas Ujian & Pensil Minimalis',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1200&auto=format&fit=crop',
  },
  {
    name: 'Siswa & Pembelajaran Aktif',
    url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
  },
];

export const DEFAULT_THEME: ThemeConfig = {
  presetId: 'ocean-blue',
  primaryColor: '#2563eb',
  accentColor: '#3b82f6',
  backgroundColor: '#ffffff',
  headerBannerUrl: BANNER_PRESETS[0].url,
  headerFont: 'Plus Jakarta Sans',
  bodyFont: 'Inter',
  isQuiz: true,
  defaultPoints: 10,
  shuffleOptions: false,
  showExplanation: true,
};

export const SAMPLE_FORMS: Record<string, FormDataState> = {
  biologi: {
    title: 'Penilaian Harian Biologi: Sel & Metabolisme',
    description:
      'Kerjakan soal-soal berikut dengan teliti. Pilih salah satu jawaban yang paling tepat. Waktu pengerjaan: 45 menit.',
    theme: { ...DEFAULT_THEME },
    questions: [
      {
        id: 'q1',
        title: 'Organel sel yang berfungsi sebagai pusat pembentukan energi (ATP) adalah...',
        type: 'RADIO',
        options: ['Mitokondria', 'Ribosom', 'Badan Golgi', 'Retikulum Endoplasma', 'Lisosom'],
        correctAnswer: 'Mitokondria',
        points: 20,
        explanation:
          'Mitokondria merupakan organel sel tempat berlangsungnya respirasi seluler aerob yang menghasilkan molekul ATP.',
        required: true,
      },
      {
        id: 'q2',
        title: 'Manakah dari pernyataan berikut yang BENAR mengenai perbedaan sel hewan dan sel tumbuhan?',
        type: 'RADIO',
        options: [
          'Sel tumbuhan memiliki dinding sel dan kloroplas, sedangkan sel hewan tidak',
          'Sel hewan memiliki vakuola sentral yang sangat besar',
          'Sel tumbuhan tidak memiliki membran sel',
          'Sel hewan memiliki plastida untuk fotosintesis',
          'Sel tumbuhan tidak memiliki mitokondria',
        ],
        correctAnswer: 'Sel tumbuhan memiliki dinding sel dan kloroplas, sedangkan sel hewan tidak',
        points: 20,
        explanation:
          'Dinding sel selulosa dan kloroplas hanya dimiliki oleh sel tumbuhan untuk mempertahankan bentuk kaku dan fotosintesis.',
        required: true,
      },
      {
        id: 'q3',
        title: 'Proses pemecahan glukosa menjadi asam piruvat pada respirasi aerob disebut...',
        type: 'RADIO',
        options: ['Glikolisis', 'Dekarboksilasi Oksidatif', 'Siklus Krebs', 'Transpor Elektron', 'Fermentasi Asam Laktat'],
        correctAnswer: 'Glikolisis',
        points: 20,
        explanation: 'Glikolisis terjadi di sitosol yang memecah glukosa (6C) menjadi 2 asam piruvat (3C).',
        required: true,
      },
      {
        id: 'q4',
        title: 'Pilihlah faktor-faktor yang dapat memengaruhi kerja enzim katalase dalam sel!',
        type: 'CHECKBOX',
        options: ['Suhu lingkungan', 'Derajat keasaman (pH)', 'Konsentrasi substrat', 'Warna pigmen klorofil'],
        correctAnswer: 'Suhu lingkungan',
        points: 20,
        explanation: 'Enzim sangat dipengaruhi oleh suhu, pH, dan konsentrasi substrat maupun inhibitor.',
        required: true,
      },
      {
        id: 'q5',
        title: 'Jelaskan secara singkat mengapa tanaman yang kekurangan cahaya matahari akan mengalami etiolasi!',
        type: 'PARAGRAPH',
        options: [],
        correctAnswer: '',
        points: 20,
        explanation:
          'Hormon auksin tidak terurai oleh cahaya sehingga sel batang memanjang secara abnormal namun daun berwarna pucat karena ketiadaan klorofil.',
        required: true,
      },
    ],
  },
  informatika: {
    title: 'Kuis Pemrograman & Logika Komputasional',
    description: 'Ujian Pemahaman Dasar Algoritma dan Struktur Data untuk Siswa SMA/SMK.',
    theme: {
      ...DEFAULT_THEME,
      presetId: 'ocean-blue',
      primaryColor: '#0284c7',
      accentColor: '#38bdf8',
      headerBannerUrl: BANNER_PRESETS[3].url,
    },
    questions: [
      {
        id: 'q1',
        title: 'Struktur data yang beroperasi dengan prinsip LIFO (Last In First Out) adalah...',
        type: 'RADIO',
        options: ['Stack (Tumpukan)', 'Queue (Antrean)', 'Array', 'Linked List', 'Binary Tree'],
        correctAnswer: 'Stack (Tumpukan)',
        points: 25,
        explanation: 'Stack memasukkan dan mengeluarkan elemen dari ujung yang sama (top) sehingga elemen terakhir masuk keluar pertama.',
        required: true,
      },
      {
        id: 'q2',
        title: 'Kompleksitas waktu rata-rata (average time complexity) dari algoritma Binary Search adalah...',
        type: 'RADIO',
        options: ['O(log n)', 'O(n)', 'O(n^2)', 'O(1)', 'O(n log n)'],
        correctAnswer: 'O(log n)',
        points: 25,
        explanation: 'Binary search membagi ruang pencarian menjadi setengah pada setiap iterasi pada array terurut.',
        required: true,
      },
      {
        id: 'q3',
        title: 'Manakah di bawah ini yang merupakan protokol keamanan komunikasi di web browser?',
        type: 'RADIO',
        options: ['HTTPS', 'FTP', 'Telnet', 'SMTP', 'SNMP'],
        correctAnswer: 'HTTPS',
        points: 25,
        explanation: 'HTTPS menggunakan enkripsi TLS/SSL untuk mengamankan pertukaran data antara browser dan server.',
        required: true,
      },
      {
        id: 'q4',
        title: 'Tuliskan output dari operasi logika: NOT (TRUE AND FALSE)!',
        type: 'SHORT_ANSWER',
        options: [],
        correctAnswer: 'TRUE',
        points: 25,
        explanation: 'TRUE AND FALSE bernilai FALSE. Kemudian NOT (FALSE) menghasilkan TRUE.',
        required: true,
      },
    ],
  },
  matematika: {
    title: 'Penilaian Harian Matematika: Aljabar & Fungsi',
    description: 'Pilihlah salah satu jawaban yang paling tepat. Notasi pangkat, akar, dan pecahan telah diformat standar.',
    theme: {
      ...DEFAULT_THEME,
      presetId: 'ocean-blue',
      primaryColor: '#2563eb',
      accentColor: '#3b82f6',
    },
    questions: [
      {
        id: 'qm1',
        title: 'Himpunan penyelesaian dari persamaan kuadrat x² - 5x + 6 = 0 adalah...',
        type: 'RADIO',
        options: ['{2, 3}', '{-2, -3}', '{1, 6}', '{-1, -6}', '{2, -3}'],
        correctAnswer: '{2, 3}',
        points: 20,
        explanation: 'Faktorisasi dari x² - 5x + 6 = (x - 2)(x - 3) = 0, sehingga didapatkan nilai x₁ = 2 atau x₂ = 3.',
        required: true,
      },
      {
        id: 'qm2',
        title: 'Jika diketahui fungsi f(x) = 2x³ - 3x² + 4x - 5, maka nilai turunan pertama f\'(1) adalah...',
        type: 'RADIO',
        options: ['2', '4', '6', '8', '10'],
        correctAnswer: '4',
        points: 20,
        explanation: 'Turunan f\'(x) = 6x² - 6x + 4. Untuk x = 1, nilai f\'(1) = 6(1)² - 6(1) + 4 = 4.',
        required: true,
      },
      {
        id: 'qm3',
        title: 'Bentuk sederhana dari operasi pecahan ½ + ¾ - ⅕ adalah...',
        type: 'RADIO',
        options: ['²¹/₂₀', '¹⁹/₂₀', '⁵/₄', '³/₂₀', '¹/₂'],
        correctAnswer: '²¹/₂₀',
        points: 20,
        explanation: 'Menyamakan penyebut ke KPK 20: 10/20 + 15/20 - 4/20 = 21/20 (atau 1 ¹/₂₀).',
        required: true,
      },
      {
        id: 'qm4',
        title: 'Berdasarkan teorema Pythagoras, panjang hipotenusa segitiga siku-siku dengan sisi 6 cm dan 8 cm adalah c = √(6² + 8²) = ...',
        type: 'RADIO',
        options: ['9 cm', '10 cm', '12 cm', '14 cm', '15 cm'],
        correctAnswer: '10 cm',
        points: 20,
        explanation: 'c = √(36 + 64) = √100 = 10 cm.',
        required: true,
      },
      {
        id: 'qm5',
        title: 'Nilai dari identitas trigonometri sin²(45°) + cos²(45°) adalah...',
        type: 'RADIO',
        options: ['0', '½', '1', '√2', '2'],
        correctAnswer: '1',
        points: 20,
        explanation: 'Berdasarkan identitas dasar trigonometri, sin²(θ) + cos²(θ) = 1 untuk setiap nilai sudut θ.',
        required: true,
      },
    ],
  },
};
