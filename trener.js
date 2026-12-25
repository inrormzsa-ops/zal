// Вкладка «Тренер»: без API. Собирает сообщение для сессии Claude (подписка, без ключей):
// «Приложение Зал» + тип запроса + текст + данные журнала. Стас вставляет его в сессию Claude Code,
// где Тренер консультирует и при необходимости меняет код (протокол: docs/ПРОТОКОЛ.md).
// Личных данных в коде нет: профиль (рост, возраст, цель, ограничения) берётся из «Целей», данные — из журнала.
localStorage.removeItem('zal-ai'); // ключ API больше не используется

function profileText(){
  const g = S.goals || {}, T = targets();
  return [`Профиль: рост ${g.h || '?'} см, возраст ${g.age || '?'}, текущий вес ${T.w ?? '?'} кг, цель ${T.goal ?? '?'} кг.`,
    `Нормы в приложении: ${T.kcal ?? '?'} ккал (базовый обмен ${T.bmr ?? '?'}), белок ${T.prot ?? '?'} г, жиры от ${T.fat ?? '?'} г, вода ${T.water} л.`,
    g.notes ? 'Ограничения и заметки: ' + g.notes : 'Ограничения и заметки: не указаны.'].join('\n');
}
function programText(){ return 'Программа (шаблон v' + (DEFAULT_PROGRAM.version || '?') + (S.progVer === DEFAULT_PROGRAM.version ? '' : ', на телефоне другая версия') + '):\n' + S.program.days.map(d => `${d.name}${d.note ? ' (' + d.note + ')' : ''}: ` + d.ex.map(e => `${e[0]} ${e[1]}×${e[2]}`).join('; ')).join('\n') + `\nНеделя программы ${weekNo()}${isDeload() ? ' — разгрузочная' : ''}, разгрузка каждую ${S.program.deloadEvery}-ю.`; }
function dataBlock(days){
  const d = today();
  return [`[Данные приложения на ${d}]`, profileText(), programText(), report(days) || `Журнал за ${days + 1} дн. пуст.`, foodText(d), sleepText(d),
    'Авто-анализ дня:\n' + (listsText(dayAnalysis(d)) || '—'), days >= 6 ? 'Авто-анализ недели:\n' + (listsText(weekAnalysis(d)) || '—') : '', '[Конец данных]'].filter(Boolean).join('\n\n');
}

const ASK = [
  ['day', 'Разбор дня', 'Разбери мой день: итог в цифрах, что улучшить, убрать, добавить, и план на завтра.', 1],
  ['week', 'Разбор недели', 'Разбери мою неделю: тренд веса и прогноз, тренировки, питание и сон, одно главное решение на следующую неделю.', 13],
  ['ask', 'Вопрос', '', 13],
  ['food', 'Что съесть', 'Что мне съесть до конца дня, чтобы закрыть белок и не выйти за калории?', 1],
  ['dev', 'Доработка приложения', 'Нужно изменить приложение: ', 6]
];
let askType = 'day';
function trainerMsg(){
  const a = ASK.find(x => x[0] === askType), txt = ($('tmsg') ? $('tmsg').value : '').trim() || a[2];
  return `Приложение «Зал». ${a[1]}.\n\n${txt}\n\n${dataBlock(a[3])}`;
}
function vChat(){
  const a = ASK.find(x => x[0] === askType);
  return `<div class="card"><h2>Сообщение Тренеру</h2>
    <div class="mute">Тренер — это сессия Claude по твоей подписке, без API и ключей. Здесь собирается сообщение: твой текст и данные журнала. Нажми «Скопировать / отправить», выбери Slack, канал #тренировки: там отвечает Тренер (Кай).</div>
    <div class="qk">${ASK.map(([k, t]) => `<button style="${k === askType ? 'background:var(--acc);color:#05202c' : ''}" onclick="askType='${k}';render()">${t}</button>`).join('')}</div>
    <textarea id="tmsg" style="min-height:90px;font-size:17px;font-family:inherit" placeholder="${esc(a[2] || 'Например: болит правое плечо на жиме, чем заменить?')}"></textarea>
    <div class="mute">Пусто — уйдёт стандартный текст запроса. Данные приложатся сами: ${a[3] === 1 ? 'сегодня и вчера' : 'последние ' + (a[3] + 1) + ' дн.'}</div>
    <button class="btn" onclick="shareText(trainerMsg())">Скопировать / отправить</button>
    <button class="btn sec" onclick="alert(trainerMsg())">Посмотреть, что уйдёт</button></div>
    <div class="card mute">Как это работает: Тренер разбирает данные, отвечает и записывает решения в свою память на Google Диске. Если нужно поменять приложение или программу, он меняет код сам, а приложение обновится при следующем открытии с интернетом.</div>`;
}

// Ссылка от Тренера: ...index.html#p=<base64url JSON {h, age, goalW, notes, w, recs, date, msg}> — данные остаются на телефоне.
(function importProfile(){
  const m = location.hash.match(/^#p=([A-Za-z0-9_-]+)$/); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  try{
    const b = m[1].replace(/-/g, '+').replace(/_/g, '/'), p = JSON.parse(decodeURIComponent(escape(atob(b))));
    window.__importedProfile = p;
  }catch(e){ alert('Ссылка профиля повреждена'); }
})();
function applyImportedProfile(){
  const p = window.__importedProfile; if (!p) return; window.__importedProfile = null;
  const got = [];
  if (['h', 'age', 'goalW', 'notes'].some(k => p[k] != null)){
    S.goals = Object.assign(S.goals || {}, {h: p.h ?? S.goals.h, age: p.age ?? S.goals.age, goalW: p.goalW ?? S.goals.goalW, notes: p.notes ?? S.goals.notes});
    got.push('профиль'); tab = 'f';
  }
  if (num(p.w) !== null && !S.body.some(b => b.date === today())){ const r = {date: today(), weight: num(p.w), waist: null, chest: null, hips: null, arm: null, note: 'из профиля'}; S.body.push(r); S.queue.push({sheet: 'Тело', row: [r.date, r.weight, null, null, null, null, r.note]}); got.push('вес'); }
  // Рекомендации Тренера: [{name, sets, reps, w, note}], заменяют прежние целиком.
  if (Array.isArray(p.recs) && (!draft || confirm('Есть незаконченная тренировка. Сбросить её и взять новый план?'))){ const d = p.date || today(); S.recs = p.recs.filter(r => r && r.name).map(r => Object.assign({date: d}, r)); S.recsAt = today(); draft = null; got.push('рекомендации на ' + S.recs.length + ' упр.'); tab = 'w'; }
  save(); alert((got.length ? 'Загружено от Тренера: ' + got.join(', ') : 'В ссылке нет данных') + (p.msg ? '\n\n' + p.msg : ''));
}

// Обновление программы: Тренер меняет program.js и поднимает version — приложение предлагает применить.
function progUpdateNote(){
  if (!DEFAULT_PROGRAM.version || S.progVer === DEFAULT_PROGRAM.version) return '';
  return `<div class="hint"><b>Тренер обновил программу</b> (версия ${esc(DEFAULT_PROGRAM.version)}).${DEFAULT_PROGRAM.changes ? '<br>' + esc(DEFAULT_PROGRAM.changes) : ''}
    <div class="row"><button class="btn" style="padding:10px" onclick="applyProgUpdate()">Применить</button><button class="btn sec" style="padding:10px" onclick="S.progVer=DEFAULT_PROGRAM.version;save();render()">Оставить свою</button></div></div>`;
}
function applyProgUpdate(){
  const own = {}; S.program.days.forEach(d => d.ex.forEach(e => { if (e[6] != null) own[e[0]] = e[6]; }));
  S.program = structuredClone(DEFAULT_PROGRAM);
  S.program.days.forEach(d => d.ex.forEach(e => { if (own[e[0]] != null){ while (e.length < 7) e.push(e.length === 3 ? null : ''); e[6] = own[e[0]]; } }));
  S.progVer = DEFAULT_PROGRAM.version; draft = null; save(); render(); alert('Программа обновлена');
}
