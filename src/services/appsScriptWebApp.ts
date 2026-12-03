import { FormDataState } from '../types/form';

/**
 * Generates a complete standalone Google Apps Script Web App (Single File Code.gs)
 * that teachers can deploy to script.google.com as a Web App to share with other teachers.
 * Styled in a clean White and Royal Blue aesthetic.
 */
export function generateStandaloneWebAppScript(formData?: FormDataState): string {
  const initialTitle = formData?.title ? JSON.stringify(formData.title) : '"Bank Soal Ujian Sekolah"';
  const initialDesc = formData?.description ? JSON.stringify(formData.description) : '"Pilihlah salah satu jawaban yang paling tepat."';

  return `/**
 * ====================================================================
 * APLIKASI WEB GOOGLE APPS SCRIPT - GOOGLE FORM GENERATOR BY HAMDANI
 * Bisa dibagikan dan digunakan langsung oleh seluruh rekan guru!
 * ====================================================================
 * 
 * PANDUAN DEPLOYMENT APLIKASI WEB UNTUK GURU (HANYA SEKALI):
 * 1. Buka https://script.google.com/
 * 2. Klik tombol "+ Proyek Baru" (+ New Project)
 * 3. Hapus semua teks bawaan, lalu TEMPEL seluruh kode ini di file "Code.gs"
 * 4. Klik ikon Disket (Simpan Proyek)
 * 5. Di pojok kanan atas, klik tombol biru "Terapkan" (Deploy) -> "Penerapan Baru" (New deployment)
 * 6. Pada ikon gerigi di kiri, pilih jenis: "Aplikasi Web" (Web app)
 * 7. Konfigurasi:
 *    - Deskripsi: FormSmart by Hamdani
 *    - Jalankan sebagai (Execute as): "Saya" (Me / email Anda)
 *    - Siapa yang memiliki akses (Who has access): "Siapa saja" (Anyone)
 * 8. Klik "Terapkan" (Deploy) -> Berikan izin akses (Authorize access)
 * 9. Salin URL Aplikasi Web yang berakhiran "/exec", lalu BAGIKAN ke rekan guru!
 * ====================================================================
 */

function doGet(e) {
  var html = getWebAppHtml();
  return HtmlService.createHtmlOutput(html)
    .setTitle('FormSmart by Hamdani')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function cleanMathUnicode(text) {
  if (!text) return '';
  var t = String(text);
  t = t.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^\$\n]+?)\$/g, '$1');
  t = t.replace(/\\(?:d?frac|cfrac)\{1\}\{2\}/g, '½');
  t = t.replace(/\\(?:d?frac|cfrac)\{1\}\{4\}/g, '¼');
  t = t.replace(/\\(?:d?frac|cfrac)\{3\}\{4\}/g, '¾');
  t = t.replace(/\\(?:d?frac|cfrac)\{([^{}]+)\}\{([^{}]+)\}/g, function(_, a, b){ return '(' + a.trim() + ')/(' + b.trim() + ')'; });
  t = t.replace(/\\sqrt\[([^{}\]]+)\]\{([^{}]+)\}/g, function(_, n, a){ return n + '√(' + a.trim() + ')'; });
  t = t.replace(/\\sqrt\{([^{}]+)\}/g, function(_, a){ return '√(' + a.trim() + ')'; });
  t = t.replace(/([a-zA-Z0-9)\]])\^2\b/g, '$1²').replace(/([a-zA-Z0-9)\]])\^3\b/g, '$1³').replace(/([a-zA-Z0-9)\]])\^n\b/g, '$1ⁿ');
  t = t.replace(/([a-zA-Z0-9)\]])_1\b/g, '$1₁').replace(/([a-zA-Z0-9)\]])_2\b/g, '$1₂').replace(/([a-zA-Z0-9)\]])_n\b/g, '$1ₙ');
  t = t.replace(/\\pm\b/g, '±').replace(/\\times\b/g, '×').replace(/\\div\b/g, '÷').replace(/\\cdot\b/g, '·');
  t = t.replace(/\\le\b|\\leq\b/g, '≤').replace(/\\ge\b|\\geq\b/g, '≥').replace(/\\neq\b/g, '≠').replace(/\\approx\b/g, '≈');
  t = t.replace(/\\pi\b/g, 'π').replace(/\\theta\b/g, 'θ').replace(/\\alpha\b/g, 'α').replace(/\\beta\b/g, 'β').replace(/\\Delta\b/g, 'Δ');
  t = t.replace(/\\degree\b|\^\\circ\b|\^\{\\circ\}/g, '°');
  return t.trim();
}

/**
 * Backend Handler: Membuat Google Form di Google Drive
 */
function buatGoogleFormDariWeb(payload) {
  try {
    var data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    var form = FormApp.create(cleanMathUnicode(data.title) || 'Bank Soal Google Form');
    form.setDescription(cleanMathUnicode(data.description) || 'Dibuat otomatis dengan FormSmart by Hamdani');
    form.setIsQuiz(data.isQuiz !== false);
    form.setCollectEmail(false);

    var questions = data.questions || [];
    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var qTitle = (i + 1) + '. ' + cleanMathUnicode(q.title || 'Pertanyaan ' + (i + 1));
      var points = q.points || 10;
      var required = q.required !== false;
      var cleanCorrect = cleanMathUnicode(q.correctAnswer);

      if (q.type === 'RADIO' || !q.type) {
        var item = form.addMultipleChoiceItem();
        item.setTitle(qTitle).setRequired(required);
        if (data.isQuiz !== false) item.setPoints(points);

        var choices = [];
        var opts = q.options || ['Opsi A', 'Opsi B', 'Opsi C', 'Opsi D'];
        for (var j = 0; j < opts.length; j++) {
          var cleanOpt = cleanMathUnicode(opts[j]);
          var isCorrect = (cleanOpt === cleanCorrect);
          choices.push(item.createChoice(cleanOpt, isCorrect));
        }
        item.setChoices(choices);

        if (q.explanation && data.isQuiz !== false) {
          var feedback = FormApp.createFeedback().setText(cleanMathUnicode(q.explanation)).build();
          item.setFeedbackForCorrect(feedback);
          item.setFeedbackForIncorrect(feedback);
        }
      } else if (q.type === 'CHECKBOX') {
        var item = form.addCheckboxItem();
        item.setTitle(qTitle).setRequired(required);
        if (data.isQuiz !== false) item.setPoints(points);
        var choices = [];
        var opts = q.options || ['Opsi 1', 'Opsi 2'];
        for (var j = 0; j < opts.length; j++) {
          var cleanOpt = cleanMathUnicode(opts[j]);
          choices.push(item.createChoice(cleanOpt, cleanOpt === cleanCorrect));
        }
        item.setChoices(choices);
      } else if (q.type === 'SHORT_ANSWER') {
        var item = form.addTextItem();
        item.setTitle(qTitle).setRequired(required);
        if (data.isQuiz !== false) item.setPoints(points);
      } else if (q.type === 'PARAGRAPH') {
        var item = form.addParagraphTextItem();
        item.setTitle(qTitle).setRequired(required);
        if (data.isQuiz !== false) item.setPoints(points);
      }
    }

    return {
      success: true,
      formId: form.getId(),
      editUrl: form.getEditUrl(),
      responderUrl: form.getPublishedUrl(),
      title: data.title
    };
  } catch (error) {
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Tampilan Web App Bersih & Modern (Kombinasi Putih dan Biru Royal)
 */
function getWebAppHtml() {
  return '<!DOCTYPE html>' +
  '<html lang="id"><head><meta charset="UTF-8"><title>FormSmart by Hamdani</title>' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<script src="https://cdn.tailwindcss.com"></script>' +
  '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">' +
  '<style>body{font-family:\\'Plus Jakarta Sans\\',sans-serif;background-color:#f8fafc;color:#0f172a;}</style>' +
  '</head><body class="min-h-screen bg-slate-50 text-slate-900 p-4 sm:p-8">' +
  '<div class="max-w-4xl mx-auto space-y-6">' +
  
  '<!-- Header Card -->' +
  '<div class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-center relative overflow-hidden">' +
  '<div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">' +
  '<span>FORMSMART TOOLS &bull; OLEH HAMDANI</span>' +
  '</div>' +
  '<h1 class="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Form<span class="text-blue-600">Smart</span> <span class="text-slate-500 text-xl sm:text-2xl font-bold">by Hamdani</span></h1>' +
  '<p class="text-slate-600 text-xs sm:text-sm mt-2 max-w-xl mx-auto leading-relaxed">Buat formulir kuis Google Form secara instan ke Google Drive akun Anda tanpa perlu input manual satu per satu.</p>' +
  '</div>' +

  '<!-- Form Input Card -->' +
  '<div class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md space-y-5">' +
  '<div><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Judul Formulir / Nama Penilaian</label>' +
  '<input id="formTitle" type="text" value=' + ${initialTitle} + ' class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition">' +
  '</div>' +
  '<div><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Petunjuk Pengerjaan Soal</label>' +
  '<input id="formDesc" type="text" value=' + ${initialDesc} + ' class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition">' +
  '</div>' +

  '<!-- Teks Soal Area -->' +
  '<div>' +
  '<div class="flex justify-between items-center mb-1.5">' +
  '<label class="text-xs font-bold text-slate-700 uppercase tracking-wider">Tempel Teks Bank Soal</label>' +
  '<span class="text-[11px] text-blue-600 font-medium">Format: 1. Soal... A. Opsi... Kunci: B</span>' +
  '</div>' +
  '<textarea id="rawQuestions" rows="9" class="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs sm:text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition leading-relaxed" placeholder="1. Organel sel yang berperan sebagai pusat respirasi dan penghasil energi adalah...\\nA. Ribosom\\nB. Mitokondria\\nC. Badan Golgi\\nD. Lisosom\\nKunci: B\\nPembahasan: Mitokondria berfungsi sebagai pusat respirasi sel dan menghasilkan ATP.\\n\\n2. Lambang sila kelima Pancasila adalah...\\nA. Bintang\\nB. Rantai\\nC. Padi dan Kapas\\nD. Kepala Banteng\\nKunci: C"></textarea>' +
  '</div>' +

  '<!-- Quiz Settings -->' +
  '<div class="flex flex-wrap items-center justify-between gap-3 bg-blue-50/60 border border-blue-200 p-4 rounded-2xl">' +
  '<label class="flex items-center space-x-2.5 text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer">' +
  '<input id="isQuiz" type="checkbox" checked class="w-4 h-4 rounded text-blue-600 focus:ring-blue-500">' +
  '<span>Jadikan Kuis (Otomatisasi Penilaian &amp; Kunci Jawaban)</span>' +
  '</label>' +
  '<div class="flex items-center space-x-2 text-xs font-medium text-slate-700">' +
  '<span>Bobot Poin per Soal:</span>' +
  '<input id="defaultPoints" type="number" value="10" class="w-16 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-center font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500">' +
  '</div>' +
  '</div>' +

  '<button id="btnSubmit" onclick="prosesBuatForm()" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md shadow-blue-500/25 transition active:scale-95 flex items-center justify-center space-x-2 text-sm sm:text-base cursor-pointer">' +
  '<span>Buat Google Form Sekarang di Google Drive Ini</span>' +
  '</button>' +

  '<div id="loadingBox" class="hidden text-center py-5 space-y-2 bg-blue-50 border border-blue-200 rounded-2xl animate-pulse">' +
  '<p class="text-sm font-bold text-blue-800">Sedang memproses dan menyisipkan soal ke Google Form Anda...</p>' +
  '<p class="text-xs text-blue-600">Mohon tunggu sebentar sampai tautan selesai dibuat.</p>' +
  '</div>' +

  '<div id="resultBox" class="hidden bg-emerald-50 border border-emerald-300 rounded-2xl p-6 space-y-4"></div>' +
  '</div>' +

  '<!-- Footer -->' +
  '<div class="text-center text-xs text-slate-500 space-y-1">' +
  '<p>FormSmart by Hamdani &bull; 100% Gratis, Tanpa Batas, &amp; Langsung Tersimpan di Google Drive</p>' +
  '</div>' +

  '</div>' +

  '<script>' +
  'function parseQuestions(text) {' +
  '  var lines = text.split(/\\r?\\n/).map(function(l){return l.trim();}).filter(function(l){return l.length>0;});' +
  '  var questions = [];' +
  '  var currQ = null;' +
  '  var currOpts = [];' +
  '  var keyLetter = null;' +
  '  function commit(){' +
  '    if(currQ && currQ.title){' +
  '      var cleanOpts = currOpts.map(function(o){return o.text;});' +
  '      var correct = cleanOpts[0] || "";' +
  '      if(keyLetter){' +
  '        var found = currOpts.find(function(o){return o.letter.toUpperCase() === keyLetter.toUpperCase();});' +
  '        if(found) correct = found.text;' +
  '      }' +
  '      questions.push({' +
  '        title: currQ.title,' +
  '        type: cleanOpts.length > 0 ? "RADIO" : "SHORT_ANSWER",' +
  '        options: cleanOpts,' +
  '        correctAnswer: correct,' +
  '        points: parseInt(document.getElementById("defaultPoints").value) || 10,' +
  '        explanation: currQ.explanation || "",' +
  '        required: true' +
  '      });' +
  '    }' +
  '    currQ = null; currOpts = []; keyLetter = null;' +
  '  }' +
  '  for(var i=0; i<lines.length; i++){' +
  '    var line = lines[i];' +
  '    var qMatch = line.match(/^(\\d+)[\\.\\)]\\s*(.+)/);' +
  '    if(qMatch){ commit(); currQ = {title: qMatch[2]}; continue; }' +
  '    var optMatch = line.match(/^([A-Ea-e])[\\.\\)\\:]\\s*(.+)/);' +
  '    if(optMatch && currQ){ currOpts.push({letter: optMatch[1], text: optMatch[2]}); continue; }' +
  '    var keyMatch = line.match(/^(kunci|jawaban|answer)\\s*[:\\=]\\s*([A-Ea-e])/i);' +
  '    if(keyMatch){ keyLetter = keyMatch[2]; continue; }' +
  '    var explMatch = line.match(/^(pembahasan|penjelasan)\\s*[:\\=]\\s*(.+)/i);' +
  '    if(explMatch && currQ){ currQ.explanation = explMatch[2]; continue; }' +
  '    if(currQ){ if(currOpts.length>0) currOpts[currOpts.length-1].text += " " + line; else currQ.title += " " + line; }' +
  '  }' +
  '  commit(); return questions;' +
  '}' +

  'function prosesBuatForm() {' +
  '  var title = document.getElementById("formTitle").value;' +
  '  var desc = document.getElementById("formDesc").value;' +
  '  var text = document.getElementById("rawQuestions").value;' +
  '  var isQuiz = document.getElementById("isQuiz").checked;' +
  '  var points = parseInt(document.getElementById("defaultPoints").value) || 10;' +
  '  var questions = parseQuestions(text);' +
  '  if(questions.length === 0){ alert("Format soal tidak terdeteksi. Pastikan ada format nomor soal: 1. Soal... A. Opsi... B. Opsi..."); return; }' +
  '  document.getElementById("btnSubmit").disabled = true;' +
  '  document.getElementById("loadingBox").classList.remove("hidden");' +
  '  document.getElementById("resultBox").classList.add("hidden");' +
  '  var payload = { title: title, description: desc, isQuiz: isQuiz, questions: questions };' +
  '  google.script.run' +
  '    .withSuccessHandler(function(res){' +
  '      document.getElementById("btnSubmit").disabled = false;' +
  '      document.getElementById("loadingBox").classList.add("hidden");' +
  '      if(res.success){' +
  '        var box = document.getElementById("resultBox");' +
  '        box.classList.remove("hidden");' +
  '        box.innerHTML = "<div class=\'flex items-center space-x-2 text-emerald-800 font-bold text-lg mb-2\'>' +
  '          <span>Google Form Berhasil Dibuat di Google Drive!</span></div>" +' +
  '          "<p class=\'text-xs text-slate-700 mb-4\'>Formulir <b>" + res.title + "</b> berhasil dibuat dengan " + questions.length + " butir soal.</p>" +' +
  '          "<div class=\'grid grid-cols-1 sm:grid-cols-2 gap-3\'>" +' +
  '          "<a href=\'" + res.editUrl + "\' target=\'_blank\' class=\'bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-center text-xs block shadow-sm\'>Buka Form (Mode Edit) &rarr;</a>" +' +
  '          "<a href=\'" + res.responderUrl + "\' target=\'_blank\' class=\'bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold py-3 px-4 rounded-xl text-center text-xs block shadow-xs\'>Link Siswa (Mengerjakan) &rarr;</a>" +' +
  '          "</div>";' +
  '      } else {' +
  '        alert("Gagal: " + res.error);' +
  '      }' +
  '    })' +
  '    .withFailureHandler(function(err){' +
  '      document.getElementById("btnSubmit").disabled = false;' +
  '      document.getElementById("loadingBox").classList.add("hidden");' +
  '      alert("Terjadi kesalahan: " + err.message);' +
  '    })' +
  '    .buatGoogleFormDariWeb(payload);' +
  '}' +
  '</script>' +
  '</body></html>';
}
`;
}
