/**
 * Utility for parsing and converting mathematical formulas and symbols into
 * clean, universally readable Unicode mathematical notations for Google Forms.
 * 
 * Google Forms does not natively render LaTeX or MathJax ($...$ or \frac{}{}).
 * This utility ensures math expressions look professional and beautifully formatted
 * across all Google Form question titles, options, and explanations.
 */

// Mapping of characters to Unicode Superscripts
const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  'n': 'ⁿ',
  'i': 'ⁱ',
  'x': 'ˣ',
  'y': 'ʸ',
  'a': 'ᵃ',
  'b': 'ᵇ',
  'c': 'ᶜ',
  'd': 'ᵈ',
  'e': 'ᵉ',
  'm': 'ᵐ',
  'p': 'ᵖ',
  't': 'ᵗ',
  'r': 'ʳ',
  's': 'ˢ',
};

// Mapping of characters to Unicode Subscripts
const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  'a': 'ₐ',
  'e': 'ₑ',
  'o': 'ₒ',
  'x': 'ₓ',
  'h': 'ₕ',
  'k': 'ₖ',
  'l': 'ₗ',
  'm': 'ₘ',
  'n': 'ₙ',
  'p': 'ₚ',
  's': 'ₛ',
  't': 'ₜ',
  'i': 'ᵢ',
  'j': 'ⱼ',
};

export function toUnicodeSuperscript(str: string): string {
  return str
    .split('')
    .map((char) => SUPERSCRIPT_MAP[char] || char)
    .join('');
}

export function toUnicodeSubscript(str: string): string {
  return str
    .split('')
    .map((char) => SUBSCRIPT_MAP[char] || char)
    .join('');
}

/**
 * Standard fraction simplifications
 */
const COMMON_FRACTIONS: Record<string, string> = {
  '1/2': '½',
  '1/3': '⅓',
  '2/3': '⅔',
  '1/4': '¼',
  '3/4': '¾',
  '1/5': '⅕',
  '2/5': '⅖',
  '3/5': '⅗',
  '4/5': '⅘',
  '1/6': '⅙',
  '5/6': '⅚',
  '1/8': '⅛',
  '3/8': '⅜',
  '5/8': '⅝',
  '7/8': '⅞',
};

/**
 * LaTeX commands and math symbols mapped to Unicode
 */
const MATH_SYMBOLS_MAP: [RegExp, string][] = [
  // Delimiters and strip wrappers
  [/\\left\s*([(\[{|])/g, '$1'],
  [/\\right\s*([)\]}|])/g, '$1'],
  [/\\left\./g, ''],
  [/\\right\./g, ''],

  // Basic Operators
  [/\\pm\b/g, '±'],
  [/\\mp\b/g, '∓'],
  [/\\times\b/g, '×'],
  [/\\div\b/g, '÷'],
  [/\\cdot\b/g, '·'],
  [/\\bullet\b/g, '•'],
  [/\\star\b/g, '★'],
  [/\\ast\b/g, '*'],
  [/\\circ\b/g, '°'],
  [/\\degree\b/g, '°'],
  [/\^\{\\circ\}/g, '°'],
  [/\^\\circ\b/g, '°'],

  // Relations
  [/\\le\b|\\leq\b/g, '≤'],
  [/\\ge\b|\\geq\b/g, '≥'],
  [/\\neq\b|\\ne\b/g, '≠'],
  [/\\approx\b/g, '≈'],
  [/\\equiv\b/g, '≡'],
  [/\\sim\b/g, '∼'],
  [/\\simeq\b/g, '≃'],
  [/\\cong\b/g, '≅'],
  [/\\propto\b/g, '∝'],
  [/\\ll\b/g, '≪'],
  [/\\gg\b/g, '≫'],

  // Calculus & Sets
  [/\\infty\b/g, '∞'],
  [/\\partial\b/g, '∂'],
  [/\\nabla\b/g, '∇'],
  [/\\int\b/g, '∫'],
  [/\\iint\b/g, '∬'],
  [/\\iiint\b/g, '∭'],
  [/\\oint\b/g, '∮'],
  [/\\sum\b/g, '∑'],
  [/\\prod\b/g, '∏'],
  [/\\in\b/g, '∈'],
  [/\\notin\b/g, '∉'],
  [/\\ni\b/g, '∋'],
  [/\\subset\b/g, '⊂'],
  [/\\subseteq\b/g, '⊆'],
  [/\\supset\b/g, '⊃'],
  [/\\supseteq\b/g, '⊇'],
  [/\\cup\b/g, '∪'],
  [/\\cap\b/g, '∩'],
  [/\\emptyset\b|\\varnothing\b/g, '∅'],
  [/\\forall\b/g, '∀'],
  [/\\exists\b/g, '∃'],
  [/\\nexists\b/g, '∄'],

  // Arrows
  [/\\to\b|\\rightarrow\b/g, '→'],
  [/\\gets\b|\\leftarrow\b/g, '←'],
  [/\\leftrightarrow\b/g, '↔'],
  [/\\Rightarrow\b|\\implies\b/g, '⇒'],
  [/\\Leftarrow\b/g, '⇐'],
  [/\\Leftrightarrow\b|\\iff\b/g, '⇔'],
  [/\\uparrow\b/g, '↑'],
  [/\\downarrow\b/g, '↓'],

  // Geometry & Logic
  [/\\angle\b/g, '∠'],
  [/\\triangle\b/g, '△'],
  [/\\perp\b/g, '⊥'],
  [/\\parallel\b/g, '∥'],
  [/\\therefore\b/g, '∴'],
  [/\\because\b/g, '∵'],
  [/\\neg\b/g, '¬'],
  [/\\wedge\b/g, '∧'],
  [/\\vee\b/g, '∨'],

  // Greek Lowercase
  [/\\alpha\b/g, 'α'],
  [/\\beta\b/g, 'β'],
  [/\\gamma\b/g, 'γ'],
  [/\\delta\b/g, 'δ'],
  [/\\epsilon\b|\\varepsilon\b/g, 'ε'],
  [/\\zeta\b/g, 'ζ'],
  [/\\eta\b/g, 'η'],
  [/\\theta\b|\\vartheta\b/g, 'θ'],
  [/\\iota\b/g, 'ι'],
  [/\\kappa\b/g, 'κ'],
  [/\\lambda\b/g, 'λ'],
  [/\\mu\b/g, 'μ'],
  [/\\nu\b/g, 'ν'],
  [/\\xi\b/g, 'ξ'],
  [/\\pi\b|\\varpi\b/g, 'π'],
  [/\\rho\b|\\varrho\b/g, 'ρ'],
  [/\\sigma\b|\\varsigma\b/g, 'σ'],
  [/\\tau\b/g, 'τ'],
  [/\\upsilon\b/g, 'υ'],
  [/\\phi\b|\\varphi\b/g, 'φ'],
  [/\\chi\b/g, 'χ'],
  [/\\psi\b/g, 'ψ'],
  [/\\omega\b/g, 'ω'],

  // Greek Uppercase
  [/\\Gamma\b/g, 'Γ'],
  [/\\Delta\b/g, 'Δ'],
  [/\\Theta\b/g, 'Θ'],
  [/\\Lambda\b/g, 'Λ'],
  [/\\Xi\b/g, 'Ξ'],
  [/\\Pi\b/g, 'Π'],
  [/\\Sigma\b/g, 'Σ'],
  [/\\Upsilon\b/g, 'Υ'],
  [/\\Phi\b/g, 'Φ'],
  [/\\Psi\b/g, 'Ψ'],
  [/\\Omega\b/g, 'Ω'],

  // Text inside math: \text{...}, \mathrm{...}, \mathbf{...}
  [/\\(text|mathrm|mathbf|mathit|textbf|textit)\{([^}]*)\}/g, '$2'],
];

/**
 * Converts LaTeX fractions like \frac{a}{b} into clean linear math:
 * e.g. \frac{1}{2} -> ½
 * e.g. \frac{x + 1}{x - 2} -> (x + 1)/(x - 2)
 */
function convertFractions(text: string): string {
  let result = text;
  let prev = '';
  // Loop to handle nested fractions
  while (result !== prev) {
    prev = result;
    result = result.replace(/\\(?:d?frac|cfrac)\{([^{}]+)\}\{([^{}]+)\}/g, (_match, num, den) => {
      const trimmedNum = num.trim();
      const trimmedDen = den.trim();
      const fractionKey = `${trimmedNum}/${trimmedDen}`;

      if (COMMON_FRACTIONS[fractionKey]) {
        return COMMON_FRACTIONS[fractionKey];
      }

      const cleanNum = /^[a-zA-Z0-9]+$/.test(trimmedNum) ? trimmedNum : `(${trimmedNum})`;
      const cleanDen = /^[a-zA-Z0-9]+$/.test(trimmedDen) ? trimmedDen : `(${trimmedDen})`;
      return `${cleanNum}/${cleanDen}`;
    });
  }
  return result;
}

/**
 * Converts LaTeX roots like \sqrt[3]{x} or \sqrt{x + 1}
 */
function convertRadicals(text: string): string {
  let result = text;
  // \sqrt[n]{x}
  result = result.replace(/\\sqrt\[([^{}\]]+)\]\{([^{}]+)\}/g, (_match, n, inner) => {
    const supN = toUnicodeSuperscript(n.trim());
    return `${supN}√(${inner.trim()})`;
  });

  // \sqrt{x}
  let prev = '';
  while (result !== prev) {
    prev = result;
    result = result.replace(/\\sqrt\{([^{}]+)\}/g, (_match, inner) => {
      const trimmed = inner.trim();
      if (/^[a-zA-Z0-9]+$/.test(trimmed)) {
        return `√${trimmed}`;
      }
      return `√(${trimmed})`;
    });
  }

  // Raw \sqrt followed by variable or number (e.g. \sqrt 2)
  result = result.replace(/\\sqrt\s*([a-zA-Z0-9])/g, '√$1');

  return result;
}

/**
 * Converts LaTeX superscripts & subscripts into Unicode
 */
function convertPowersAndIndices(text: string): string {
  let result = text;

  // Bracketed superscripts: e.g. x^{2}, x^{-1}, x^{10}, (a+b)^{3}
  result = result.replace(/([a-zA-Z0-9)\]])\^\{([a-zA-Z0-9+\-=()]+)\}/g, (_match, base, exp) => {
    return `${base}${toUnicodeSuperscript(exp)}`;
  });

  // Simple single-char superscripts: e.g. x^2, y^3, a^n
  result = result.replace(/([a-zA-Z0-9)\]])\^([0-9a-zA-Z+\-])/g, (_match, base, exp) => {
    return `${base}${toUnicodeSuperscript(exp)}`;
  });

  // Bracketed subscripts: e.g. x_{1}, a_{n}, H_{2}O
  result = result.replace(/([a-zA-Z0-9)\]])_\{([a-zA-Z0-9+\-=()]+)\}/g, (_match, base, sub) => {
    return `${base}${toUnicodeSubscript(sub)}`;
  });

  // Simple single-char subscripts: e.g. x_1, a_n, H_2O
  result = result.replace(/([a-zA-Z0-9)\]])_([0-9a-zA-Z+\-])/g, (_match, base, sub) => {
    return `${base}${toUnicodeSubscript(sub)}`;
  });

  return result;
}

/**
 * Main function: formats any raw string containing LaTeX, OMML text, or math notation
 * into clean, universally readable Unicode math for Google Forms.
 */
export function formatMathForGoogleForms(input: string): string {
  if (!input || typeof input !== 'string') return input || '';

  let text = input;

  // 1. Remove LaTeX math delimiters ($$, $, \(, \), \[, \])
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  text = text.replace(/\$([^\$\n]+?)\$/g, '$1');
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, '$1');
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, '$1');

  // 2. Convert fractions
  text = convertFractions(text);

  // 3. Convert radicals (square roots, n-th roots)
  text = convertRadicals(text);

  // 4. Convert LaTeX symbols and Greek letters
  for (const [regex, replacement] of MATH_SYMBOLS_MAP) {
    text = text.replace(regex, replacement);
  }

  // 5. Convert superscripts and subscripts (powers, indices, exponents)
  text = convertPowersAndIndices(text);

  // 6. Clean up remaining LaTeX math constructs like \quad, \qquad, \;, \!, \,
  text = text.replace(/\\[,;!]|\\quad|\\qquad/g, ' ');

  // 7. Clean up redundant spaces
  text = text.replace(/[ \t]{2,}/g, ' ');

  return text.trim();
}

/**
 * Deeply formats all question fields (title, options, correctAnswer, explanation)
 * in a questions list so Google Forms always receives clean Unicode math.
 */
export function sanitizeQuestionsMath<T extends { title: string; options?: string[]; correctAnswer?: string; explanation?: string }>(
  questions: T[]
): T[] {
  return questions.map((q) => {
    const formattedTitle = formatMathForGoogleForms(q.title);
    const formattedOptions = q.options?.map((opt) => formatMathForGoogleForms(opt));
    const formattedCorrect = q.correctAnswer ? formatMathForGoogleForms(q.correctAnswer) : q.correctAnswer;
    const formattedExplanation = q.explanation ? formatMathForGoogleForms(q.explanation) : q.explanation;

    return {
      ...q,
      title: formattedTitle,
      options: formattedOptions,
      correctAnswer: formattedCorrect,
      explanation: formattedExplanation,
    };
  });
}
