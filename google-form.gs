/**
 * Жан радары: Google Form-дарды автоматты түрде жасайтын скрипт.
 *
 * Қалай іске қосу керек:
 * 1. https://script.google.com сайтын ашып, «Жаңа жоба» (New project) батырмасын басыңыз.
 * 2. Ондағы мәтінді толық өшіріп, осы файлдың бәрін көшіріп қойыңыз.
 * 3. Жоғарыдағы тізімнен createJanRadarForms функциясын таңдап, «Іске қосу» (Run) батырмасын басыңыз.
 * 4. Google рұқсат сұрайды: аккаунтыңызды таңдап, «Advanced», «Go to ... (unsafe)», «Allow» батырмаларын басыңыз.
 *    Скриптті өзіңіз жасағандықтан, бұл қалыпты жағдай.
 * 5. Аяқталған соң, «Орындау журналы» (Execution log) ашылады. Онда 4 сілтеме шығады:
 *    - Сайтқа қоятын сілтеме: «Кіру және QR» бөліміндегі «Оқушыларға арналған форманың сілтемесі» өрісіне қойыңыз.
 *    - Ұжым пульсі сілтемесі: «Ұжым пульсі формасының сілтемесі» өрісіне қойыңыз.
 *    - Форманы өңдеу сілтемесі және Google Sheets кестесінің сілтемесі: өзіңізге сақтап қойыңыз.
 */
function createJanRadarForms() {
  // ---------- Оқушылардың күнделікті белгісі ----------
  const form = FormApp.create('Жан радары: күнделікті белгі');
  form.setDescription('Жауапты тек мектеп психологы көреді. Қазір өте қиын болса: 111 (тегін, тәулік бойы).');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(false);
  form.setConfirmationMessage('Рақмет! Сенің жауабыңды тек мектеп психологы көреді. Қазір өте қиын болса: 111 (тегін, тәулік бойы).');
  try { form.setRequireLogin(false); } catch (e) { /* жеке Gmail аккаунтында бұл баптау жоқ, ол онсыз да өшірулі */ }

  // Сұрақтардың аттары сайттағы «Деректер» бөлімі бағандарды тануы үшін дәл осылай болуы керек.
  // Сұрақтардың бәрі «Қысқа жауап» түрінде: оларды оқушы емес, сайт толтырады.
  const Q = [
    ['KOD', 'Код', false],
    ['S',   'Сынып', false],
    ['N',   'Аты-жөні', false],
    ['M',   'Көңіл-күй (1–5)', true],
    ['W',   'Сезім', false],
    ['R',   'Себеп', false],
    ['H',   'Психологпен сөйлесу', false],
    ['A',   'Сенімді ересек', false],
    ['U',   'Ренжіту', false]
  ];
  const resp = form.createResponse();
  Q.forEach(function (q) {
    const item = form.addTextItem().setTitle(q[1]).setRequired(q[2]);
    resp.withItemResponse(item.createResponse(q[0]));
  });
  const prefilled = resp.toPrefilledUrl();

  // Жауаптар жиналатын Google Sheets кестесі
  const ss = SpreadsheetApp.create('Жан радары: күнделікті белгілер (жауаптар)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // ---------- Ұжым пульсі (мұғалімдерге, анонимді) ----------
  const staff = FormApp.create('Жан радары: ұжым пульсі');
  staff.setDescription('Аптасына бір рет, 3 сұрақ. Толық анонимді: email жиналмайды.');
  staff.setCollectEmail(false);
  staff.setLimitOneResponsePerUser(false);
  staff.setConfirmationMessage('Рақмет! Жауабыңыз жалпы көрсеткішке қосылды.');
  try { staff.setRequireLogin(false); } catch (e) {}
  staff.addScaleItem().setTitle('Осы аптада қаншалықты шаршадыңыз?').setBounds(1, 5).setLabels('мүлдем жоқ', 'өте қатты').setRequired(true);
  staff.addScaleItem().setTitle('Жұмыс жүктемесі қаншалықты ауыр болды?').setBounds(1, 5).setLabels('жеңіл', 'өте ауыр').setRequired(true);
  staff.addScaleItem().setTitle('Жұмысыңыздан қаншалықты қанағат алдыңыз?').setBounds(1, 5).setLabels('мүлдем жоқ', 'толық').setRequired(true);
  const ss2 = SpreadsheetApp.create('Жан радары: ұжым пульсі (жауаптар)');
  staff.setDestination(FormApp.DestinationType.SPREADSHEET, ss2.getId());

  Logger.log('1) САЙТҚА ҚОЯТЫН СІЛТЕМЕ (оқушылар формасы):\n' + prefilled);
  Logger.log('2) Ұжым пульсі сілтемесі:\n' + staff.getPublishedUrl());
  Logger.log('3) Оқушылар формасын өңдеу:\n' + form.getEditUrl());
  Logger.log('4) Жауаптар кестесі (оқушылар):\n' + ss.getUrl() + '\n   Ұжым пульсі кестесі:\n' + ss2.getUrl());
}
