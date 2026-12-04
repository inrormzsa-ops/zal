// Вставить в таблицу: Расширения → Apps Script. Развернуть → Новое развёртывание → Веб-приложение, запуск от моего имени, доступ: все.
// После правки кода: Развернуть → Управление развёртываниями → карандаш → Версия: новая (адрес /exec не меняется).
// Адрес /exec ввести в приложении (вкладка «Ещё»). Ключ: свойство скрипта TOKEN (Настройки проекта → Свойства скрипта).
// Без TOKEN приложение пишет как раньше, но Тренер (Grok) не может ни читать данные, ни писать рекомендации.
//
// POST {token, rows:[{sheet,row}], program?}  — приложение: строки журнала + снимок программы.
// POST {token, recs:[{name,sets,reps,w,note}]} — Тренер: рекомендации, лист «Рекомендации» перезаписывается целиком.
// GET  ?action=recs&token=...                 — приложение забирает рекомендации.
// GET  ?action=data&token=...&days=42         — Тренер забирает журнал, программу и прошлые рекомендации.
const HEAD = {
  'Тренировки': ['дата', 'день', 'упражнение', 'подход', 'вес без грифа, кг', 'гриф, кг', 'всего, кг', 'повторы'],
  'Кардио': ['дата', 'вид', 'минуты', 'наклон', 'скорость', 'км', 'заметка'],
  'Тело': ['дата', 'вес, кг', 'талия', 'грудь', 'бёдра', 'рука', 'заметка'],
  'Питание': ['дата', 'время', 'что', 'кол-во', 'ед.', 'ккал', 'белок', 'жиры', 'углеводы'],
  'Сон': ['дата', 'лёг', 'встал', 'часы', 'качество 1-5', 'энергия 1-5', 'вода, л']
};
const REC_HEAD = ['упражнение', 'подходы', 'повторы', 'вес, кг', 'комментарий', 'дата'];
const PROG_HEAD = ['день', 'упражнение', 'подходы', 'повторы', 'гриф, кг'];

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function key() { return PropertiesService.getScriptProperties().getProperty('TOKEN'); }
function sheet(ss, name, head) { const sh = ss.getSheetByName(name) || ss.insertSheet(name); if (sh.getLastRow() === 0) sh.appendRow(head); return sh; }
function rewrite(sh, head, rows) {
  sh.clearContents(); sh.appendRow(head);
  if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows.map(r => head.map((_, i) => r[i] === null || r[i] === undefined ? '' : r[i])));
}
function ymd(v) { return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v); }
function table(ss, name, fromDate) {
  const sh = ss.getSheetByName(name); if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues(), head = v.shift();
  return v.map(r => Object.fromEntries(head.map((h, i) => [h, i === 0 || h === 'дата' ? ymd(r[i]) : r[i] instanceof Date ? Utilities.formatDate(r[i], Session.getScriptTimeZone(), 'HH:mm') : r[i]])))
          .filter(o => !fromDate || !o['дата'] || o['дата'] >= fromDate);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents), k = key();
    if (k && body.token !== k) return out({ok: false, error: 'ключ'});
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (body.recs) {
        if (!k) return out({ok: false, error: 'задайте TOKEN в свойствах скрипта'});
        const d = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
        rewrite(sheet(ss, 'Рекомендации', REC_HEAD), REC_HEAD, body.recs.filter(r => r && r.name).map(r => [r.name, r.sets, r.reps, r.w, r.note, r.date || d]));
        return out({ok: true, n: body.recs.length});
      }
      (body.rows || []).forEach(r => {
        if (!HEAD[r.sheet]) return;
        sheet(ss, r.sheet, HEAD[r.sheet]).appendRow(r.row.map(v => v === null ? '' : v));
      });
      if (body.program) {
        const p = body.program;
        rewrite(sheet(ss, 'Программа', PROG_HEAD), PROG_HEAD, p.days.flatMap(d => d.ex.map(x => [d.name, x[0], x[1], x[2], x[3]])));
        PropertiesService.getScriptProperties().setProperty('PROGRAM_META', JSON.stringify({start: p.start, deloadEvery: p.deloadEvery, notes: p.days.map(d => [d.name, d.note || ''])}));
      }
      return out({ok: true, n: (body.rows || []).length});
    } finally { lock.releaseLock(); }
  } catch (err) { return out({ok: false, error: String(err)}); }
}

function doGet(e) {
  try {
    const p = e.parameter || {}, k = key();
    if (!k) return out({ok: false, error: 'задайте TOKEN в свойствах скрипта'});
    if (p.token !== k) return out({ok: false, error: 'ключ'});
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const recs = table(ss, 'Рекомендации').map(o => ({name: o['упражнение'], sets: o['подходы'], reps: o['повторы'], w: o['вес, кг'], note: o['комментарий'], date: o['дата']}));
    if (p.action === 'recs') return out({ok: true, recs});
    if (p.action === 'data') {
      const days = Math.min(365, Number(p.days) || 42);
      const from = Utilities.formatDate(new Date(Date.now() - days * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd');
      const meta = JSON.parse(PropertiesService.getScriptProperties().getProperty('PROGRAM_META') || '{}');
      return out({ok: true, today: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'), program: {meta, exercises: table(ss, 'Программа')},
        workouts: table(ss, 'Тренировки', from), cardio: table(ss, 'Кардио', from), body: table(ss, 'Тело', from),
        food: table(ss, 'Питание', from), sleep: table(ss, 'Сон', from), recs});
    }
    return out({ok: false, error: 'action: recs или data'});
  } catch (err) { return out({ok: false, error: String(err)}); }
}
