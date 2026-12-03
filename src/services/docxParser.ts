import JSZip from 'jszip';
import mammoth from 'mammoth';
import { QuestionItem } from '../types/form';
import { formatMathForGoogleForms, toUnicodeSuperscript, toUnicodeSubscript } from '../utils/mathFormatter';

export interface ParsedDocxResult {
  title: string;
  description: string;
  questions: QuestionItem[];
  rawText: string;
}

/**
 * Helper to find element child by localName (ignoring XML namespace prefix like 'w:' or 'm:')
 */
function getDirectChild(parent: Element, targetName: string): Element | null {
  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    const local = child.localName || child.tagName.replace(/^.*:/, '');
    if (local === targetName) {
      return child;
    }
  }
  return null;
}

function parseOmmlChildren(parent: Element): string {
  let text = '';
  for (let i = 0; i < parent.childNodes.length; i++) {
    text += parseOmmlNode(parent.childNodes[i]);
  }
  return text;
}

/**
 * Parses Office Math Markup Language (OMML) nodes from Word into clean Unicode math
 */
function parseOmmlNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as Element;
  const tagName = el.localName || el.tagName.replace(/^.*:/, '');

  // Math text node
  if (tagName === 't') {
    return el.textContent || '';
  }

  // Fraction: <m:f> -> <m:num> / <m:den>
  if (tagName === 'f') {
    const numEl = getDirectChild(el, 'num');
    const denEl = getDirectChild(el, 'den');
    const num = numEl ? parseOmmlChildren(numEl).trim() : '';
    const den = denEl ? parseOmmlChildren(denEl).trim() : '';

    if (num === '1' && den === '2') return '½';
    if (num === '1' && den === '4') return '¼';
    if (num === '3' && den === '4') return '¾';
    if (num === '1' && den === '3') return '⅓';
    if (num === '2' && den === '3') return '⅔';

    const cleanNum = /^[a-zA-Z0-9]+$/.test(num) ? num : `(${num})`;
    const cleanDen = /^[a-zA-Z0-9]+$/.test(den) ? den : `(${den})`;
    return `${cleanNum}/${cleanDen}`;
  }

  // Superscript: <m:sSup> -> base^sup
  if (tagName === 'sSup') {
    const baseEl = getDirectChild(el, 'e');
    const supEl = getDirectChild(el, 'sup');
    const base = baseEl ? parseOmmlChildren(baseEl) : '';
    const sup = supEl ? parseOmmlChildren(supEl) : '';
    return `${base}${toUnicodeSuperscript(sup)}`;
  }

  // Subscript: <m:sSub> -> base_sub
  if (tagName === 'sSub') {
    const baseEl = getDirectChild(el, 'e');
    const subEl = getDirectChild(el, 'sub');
    const base = baseEl ? parseOmmlChildren(baseEl) : '';
    const sub = subEl ? parseOmmlChildren(subEl) : '';
    return `${base}${toUnicodeSubscript(sub)}`;
  }

  // Subscript + Superscript: <m:sSubSup>
  if (tagName === 'sSubSup') {
    const baseEl = getDirectChild(el, 'e');
    const subEl = getDirectChild(el, 'sub');
    const supEl = getDirectChild(el, 'sup');
    const base = baseEl ? parseOmmlChildren(baseEl) : '';
    const sub = subEl ? parseOmmlChildren(subEl) : '';
    const sup = supEl ? parseOmmlChildren(supEl) : '';
    return `${base}${toUnicodeSubscript(sub)}${toUnicodeSuperscript(sup)}`;
  }

  // Radical / Square root: <m:rad>
  if (tagName === 'rad') {
    const degEl = getDirectChild(el, 'deg');
    const eEl = getDirectChild(el, 'e');
    const deg = degEl ? parseOmmlChildren(degEl).trim() : '';
    const radicand = eEl ? parseOmmlChildren(eEl).trim() : '';
    if (deg) {
      return `${toUnicodeSuperscript(deg)}√(${radicand})`;
    }
    return `√(${radicand})`;
  }

  // Delimiter / Parentheses: <m:d>
  if (tagName === 'd') {
    const eEl = getDirectChild(el, 'e');
    const content = eEl ? parseOmmlChildren(eEl).trim() : '';
    return `(${content})`;
  }

  // Generic traversal
  return parseOmmlChildren(el);
}

/**
 * Extracts raw text and equation formulas directly from Word's document.xml
 */
async function extractFromDocumentXml(arrayBuffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('word/document.xml not found');
  }

  const xmlText = await docFile.async('text');
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');

  // Check for XML parsing error
  if (doc.querySelector('parsererror')) {
    throw new Error('XML parsing error');
  }

  const paragraphs = doc.getElementsByTagNameNS('*', 'p');
  const lines: string[] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const p = paragraphs[pIdx];
    let pText = '';

    for (let cIdx = 0; cIdx < p.children.length; cIdx++) {
      const child = p.children[cIdx];
      const childName = child.localName || child.tagName.replace(/^.*:/, '');

      // Standard text run: <w:r>
      if (childName === 'r') {
        const isSup =
          child.querySelector('vertAlign[w\\:val="superscript"]') ||
          child.querySelector('vertAlign[val="superscript"]');
        const isSub =
          child.querySelector('vertAlign[w\\:val="subscript"]') ||
          child.querySelector('vertAlign[val="subscript"]');
        const tEl = child.querySelector('t');
        const text = tEl ? tEl.textContent || '' : '';

        if (isSup) {
          pText += toUnicodeSuperscript(text);
        } else if (isSub) {
          pText += toUnicodeSubscript(text);
        } else {
          pText += text;
        }
      }
      // Math equations: <m:oMath> or <m:oMathPara>
      else if (childName === 'oMath' || childName === 'oMathPara') {
        pText += ' ' + parseOmmlNode(child) + ' ';
      }
      // Tab character: <w:tab/>
      else if (childName === 'tab') {
        pText += ' ';
      }
    }

    const trimmed = pText.trim();
    if (trimmed.length > 0) {
      lines.push(trimmed);
    }
  }

  return lines.join('\n');
}

/**
 * Extracts full text from docx with full math and symbol support
 */
export async function extractTextFromDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // Try extracting directly from document.xml first (preserves OMML equations & symbols)
  try {
    const xmlExtracted = await extractFromDocumentXml(arrayBuffer);
    if (xmlExtracted && xmlExtracted.trim().length > 10) {
      return xmlExtracted;
    }
  } catch (err) {
    console.warn('Direct XML math extraction fallback to mammoth:', err);
  }

  // Fallback to mammoth
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value || '';
}

/**
 * Smart heuristic regex parser for standard Indonesian bank soal format
 * with comprehensive mathematical symbol & formula formatting.
 */
export function parseLocalQuestions(text: string): ParsedDocxResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let detectedTitle = 'Bank Soal Ujian';
  let detectedDescription = 'Pilihlah salah satu jawaban yang paling tepat.';
  const questions: QuestionItem[] = [];

  // Check if first line could be title
  if (lines.length > 0 && !/^\d+[\.\)]/.test(lines[0])) {
    detectedTitle = lines[0].replace(/^(bank soal|ujian|penilaian|soal)\s*[:\-]?\s*/i, '').trim();
    if (detectedTitle.length < 5) detectedTitle = lines[0];
  }

  // Regex to detect question starts: e.g. "1.", "1)", "Soal 1:", "[1]"
  const questionStartRegex = /^(\d+)[\.\)]\s*(.+)/;
  // Regex to detect options: e.g. "A.", "a)", "A .", "(A)"
  const optionRegex = /^([A-Ea-e])[\.\)\:]\s*(.+)/;
  // Regex for answer key: "Kunci:", "Kunci Jawaban:", "Jawaban:"
  const keyRegex = /^(kunci(\s*jawaban)?|jawaban|answer|key)\s*[:\=]\s*([A-Ea-e])/i;
  // Regex for explanation: "Pembahasan:", "Penjelasan:"
  const explRegex = /^(pembahasan|penjelasan|feedback|alasan)\s*[:\=]\s*(.+)/i;

  let currentQuestion: Partial<QuestionItem> | null = null;
  let currentOptions: { letter: string; text: string }[] = [];
  let pendingKeyLetter: string | null = null;

  function commitCurrent() {
    if (currentQuestion && currentQuestion.title) {
      const qId = 'q_' + Math.random().toString(36).substring(2, 9);
      // Clean and format math in options
      const cleanOptions = currentOptions.map((o) => formatMathForGoogleForms(o.text));

      // Determine correct answer
      let correctAnswer = '';
      if (pendingKeyLetter) {
        const found = currentOptions.find(
          (o) => o.letter.toUpperCase() === pendingKeyLetter?.toUpperCase()
        );
        if (found) {
          correctAnswer = formatMathForGoogleForms(found.text);
        }
      }

      // If no key explicitly found, default to first option
      if (!correctAnswer && cleanOptions.length > 0) {
        correctAnswer = cleanOptions[0];
      }

      questions.push({
        id: qId,
        title: formatMathForGoogleForms(currentQuestion.title),
        type: cleanOptions.length > 0 ? 'RADIO' : 'SHORT_ANSWER',
        options: cleanOptions,
        correctAnswer,
        points: 10,
        explanation: formatMathForGoogleForms(currentQuestion.explanation || ''),
        required: true,
      });
    }
    currentQuestion = null;
    currentOptions = [];
    pendingKeyLetter = null;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check for question start
    const qMatch = line.match(questionStartRegex);
    if (qMatch) {
      commitCurrent();
      currentQuestion = {
        title: qMatch[2].trim(),
      };
      continue;
    }

    // Check for option
    const optMatch = line.match(optionRegex);
    if (optMatch && currentQuestion) {
      currentOptions.push({
        letter: optMatch[1].toUpperCase(),
        text: optMatch[2].trim(),
      });
      continue;
    }

    // Check for answer key
    const keyMatch = line.match(keyRegex);
    if (keyMatch) {
      pendingKeyLetter = keyMatch[3].toUpperCase();
      continue;
    }

    // Check for explanation
    const explMatch = line.match(explRegex);
    if (explMatch && currentQuestion) {
      currentQuestion.explanation = explMatch[2].trim();
      continue;
    }

    // Additional text line
    if (currentQuestion) {
      if (currentOptions.length > 0) {
        // Appending to last option
        currentOptions[currentOptions.length - 1].text += ' ' + line;
      } else {
        // Appending to question title
        currentQuestion.title += ' ' + line;
      }
    }
  }

  commitCurrent();

  return {
    title: formatMathForGoogleForms(detectedTitle || 'Bank Soal Ujian'),
    description: formatMathForGoogleForms(detectedDescription),
    questions,
    rawText: text,
  };
}

/**
 * Downloads a sample Word / template file for users to test math and standard questions
 */
export function downloadSampleBankSoalDocx() {
  const content = `BANK SOAL MATEMATIKA & SAINS SMA
Petunjuk: Pilihlah salah satu jawaban yang paling tepat pada huruf A, B, C, D, atau E!

1. Himpunan penyelesaian dari persamaan kuadrat x² - 5x + 6 = 0 adalah...
A. {2, 3}
B. {-2, -3}
C. {1, 6}
D. {-1, -6}
E. {2, -3}
Kunci: A
Pembahasan: Faktor dari x² - 5x + 6 = (x - 2)(x - 3) = 0, sehingga x₁ = 2 atau x₂ = 3.

2. Jika diketahui f(x) = 2x³ - 3x² + 4x - 5, maka nilai turunan pertama f'(1) adalah...
A. 2
B. 4
C. 6
D. 8
E. 10
Kunci: B
Pembahasan: f'(x) = 6x² - 6x + 4. Untuk x = 1, f'(1) = 6(1)² - 6(1) + 4 = 4.

3. Nilai dari sin²(45°) + cos²(45°) adalah...
A. 0
B. ½
C. 1
D. √2
E. 2
Kunci: C
Pembahasan: Berdasarkan identitas trigonometri dasar, sin²(θ) + cos²(θ) = 1 untuk setiap sudut θ.

4. Sebuah segitiga siku-siku memiliki panjang sisi tegak 6 cm dan 8 cm. Panjang sisi miring (hipotenusa) segitiga tersebut adalah...
A. 9 cm
B. 10 cm
C. 12 cm
D. 14 cm
E. 15 cm
Kunci: B
Pembahasan: Menggunakan teorema Pythagoras: c = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.

5. Jika log₂ 8 = x, maka nilai x adalah...
A. 2
B. 3
C. 4
D. 6
E. 8
Kunci: B
Pembahasan: Karena 2³ = 8, maka log₂ 8 = 3.
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Template_Bank_Soal_Matematika_Google_Form.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
