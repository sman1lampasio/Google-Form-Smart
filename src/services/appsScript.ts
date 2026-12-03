import { FormDataState } from '../types/form';
import { formatMathForGoogleForms } from '../utils/mathFormatter';

export function generateAppsScript(formData: FormDataState): string {
  const cleanTitle = formatMathForGoogleForms(formData.title || 'Bank Soal Otomatis');
  const cleanDesc = formatMathForGoogleForms(formData.description || 'Dibuat otomatis dengan FormSmart by Hamdani');
  const sanitizedTitle = JSON.stringify(cleanTitle);
  const sanitizedDesc = JSON.stringify(cleanDesc);
  const isQuiz = formData.theme.isQuiz;
  const shuffle = formData.theme.shuffleOptions;

  let code = `/**
 * ====================================================================
 * GOOGLE APPS SCRIPT - FORMSMART BY HAMDANI
 * Judul: ${cleanTitle}
 * Dihasilkan pada: ${new Date().toLocaleString('id-ID')}
 * ====================================================================
 * CARA MENGGUNAKAN:
 * 1. Buka https://script.google.com/
 * 2. Klik tombol "Proyek Baru" (+ New Project)
 * 3. Hapus semua teks di editor, lalu TEMPEL seluruh kode ini
 * 4. Klik ikon Disket (Simpan) -> lalu klik "Jalankan" (Run)
 * 5. Berikan izin akses (Review Permissions) saat diminta
 * 6. Formulir akan otomatis terbuat di Google Drive Anda!
 * ====================================================================
 */

function buatGoogleFormOtomatis() {
  // 1. Buat Formulir Baru
  var form = FormApp.create(${sanitizedTitle});
  form.setDescription(${sanitizedDesc});
  form.setIsQuiz(${isQuiz});
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);

  Logger.log('Memulai pembuatan soal untuk: ' + ${sanitizedTitle});
`;

  formData.questions.forEach((q, index) => {
    const formattedQTitle = formatMathForGoogleForms(q.title);
    const qTitle = JSON.stringify(`${index + 1}. ${formattedQTitle}`);
    const qPoints = q.points || formData.theme.defaultPoints || 10;
    const required = q.required;

    code += `\n  // Soal No. ${index + 1} (${q.type})\n`;

    if (q.type === 'RADIO') {
      code += `  var item${index} = form.addMultipleChoiceItem();\n`;
      code += `  item${index}.setTitle(${qTitle});\n`;
      code += `  item${index}.setRequired(${required});\n`;
      if (isQuiz) {
        code += `  item${index}.setPoints(${qPoints});\n`;
      }

      code += `  item${index}.setChoices([\n`;
      q.options.forEach((opt, optIdx) => {
        const cleanOpt = formatMathForGoogleForms(opt);
        const isCorrect = cleanOpt === formatMathForGoogleForms(q.correctAnswer);
        const comma = optIdx < q.options.length - 1 ? ',' : '';
        code += `    item${index}.createChoice(${JSON.stringify(cleanOpt)}, ${isCorrect})${comma}\n`;
      });
      code += `  ]);\n`;

      if (isQuiz && q.explanation) {
        code += `  var feedback${index} = FormApp.createFeedback().setText(${JSON.stringify(formatMathForGoogleForms(q.explanation))}).build();\n`;
        code += `  item${index}.setFeedbackForCorrect(feedback${index});\n`;
        code += `  item${index}.setFeedbackForIncorrect(feedback${index});\n`;
      }
    } else if (q.type === 'CHECKBOX') {
      code += `  var item${index} = form.addCheckboxItem();\n`;
      code += `  item${index}.setTitle(${qTitle});\n`;
      code += `  item${index}.setRequired(${required});\n`;
      if (isQuiz) {
        code += `  item${index}.setPoints(${qPoints});\n`;
      }
      code += `  item${index}.setChoices([\n`;
      q.options.forEach((opt, optIdx) => {
        const isCorrect = opt === q.correctAnswer;
        const comma = optIdx < q.options.length - 1 ? ',' : '';
        code += `    item${index}.createChoice(${JSON.stringify(opt)}, ${isCorrect})${comma}\n`;
      });
      code += `  ]);\n`;
    } else if (q.type === 'DROP_DOWN') {
      code += `  var item${index} = form.addListItem();\n`;
      code += `  item${index}.setTitle(${qTitle});\n`;
      code += `  item${index}.setRequired(${required});\n`;
      if (isQuiz) {
        code += `  item${index}.setPoints(${qPoints});\n`;
      }
      code += `  item${index}.setChoiceValues(${JSON.stringify(q.options)});\n`;
    } else if (q.type === 'SHORT_ANSWER') {
      code += `  var item${index} = form.addTextItem();\n`;
      code += `  item${index}.setTitle(${qTitle});\n`;
      code += `  item${index}.setRequired(${required});\n`;
      if (isQuiz) {
        code += `  item${index}.setPoints(${qPoints});\n`;
      }
    } else if (q.type === 'PARAGRAPH') {
      code += `  var item${index} = form.addParagraphTextItem();\n`;
      code += `  item${index}.setTitle(${qTitle});\n`;
      code += `  item${index}.setRequired(${required});\n`;
      if (isQuiz) {
        code += `  item${index}.setPoints(${qPoints});\n`;
      }
    }
  });

  code += `
  // Selesai & Tampilkan URL
  Logger.log('====================================');
  Logger.log('BERHASIL! Google Form telah terbuat:');
  Logger.log('Link Edit: ' + form.getEditUrl());
  Logger.log('Link Pengisian: ' + form.getPublishedUrl());
  Logger.log('====================================');
}
`;

  return code;
}
