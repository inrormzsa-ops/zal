// Вставить в таблицу: Расширения → Apps Script. Развернуть → Новое развёртывание → Веб-приложение, запуск от моего имени, доступ: все.
// Адрес /exec ввести в приложении (вкладка «Ещё»). Ключ необязателен: если задать свойство скрипта TOKEN, приложение должно прислать тот же ключ.
const HEAD = {
  'Тренировки': ['дата', 'день', 'упражнение', 'подход', 'вес без грифа, кг', 'гриф, кг', 'всего, кг', 'повторы'],
  'Кардио': ['дата', 'вид', 'минуты', 'наклон', 'скорость', 'км', 'заметка'],
  'Тело': ['дата', 'вес, кг', 'талия', 'грудь', 'бёдра', 'рука', 'заметка']
};
function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const body = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (key && body.token !== key) return out({ok: false, error: 'ключ'});
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    body.rows.forEach(r => {
      if (!HEAD[r.sheet]) return;
      const sh = ss.getSheetByName(r.sheet) || ss.insertSheet(r.sheet);
      if (sh.getLastRow() === 0) sh.appendRow(HEAD[r.sheet]);
      sh.appendRow(r.row.map(v => v === null ? '' : v));
    });
    lock.releaseLock();
    return out({ok: true, n: body.rows.length});
  } catch (err) { return out({ok: false, error: String(err)}); }
}
