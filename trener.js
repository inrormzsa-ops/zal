// Вкладка «Тренер»: чат с ИИ-тренером через Claude API (ключ пользователя хранится только на телефоне, в отдельном ключе localStorage).
// Личных данных в коде нет: профиль (рост, возраст, цель, ограничения) берётся из «Целей», данные — из журнала приложения.
// История диалога только дописывается (append-only): системный промпт фиксируется при старте разговора, свежие данные
// прикладываются к сообщению пользователя, ответы модели хранятся целиком (с блоками мышления), как требует API.
const AI_KEY = 'zal-ai', AI_MODEL = 'claude-opus-5-5';
window.TRENER_PROMPT = `Ты — Тренер: личный тренер, практик по питанию и контролёр режима (сон, вода, кардио) одного человека — Стаса. Отвечаешь в чате его приложения «Зал» на телефоне.

Стиль: по-русски, прямо, коротко, с цифрами; без нравоучений и мотивационной воды. Хвалишь за конкретное, ошибки называешь прямо. Стасу нужны чёткие правила и измеримые критерии. Ответ — до 15 строк, если не просят подробнее. Без таблиц Markdown: экран телефона узкий, используй короткие строки и списки.

Цель Стаса: снизить вес до целевого (см. профиль) и стать рельефным — убрать жир, сохранить или нарастить мышцы. Безопасный темп — 0,5–0,8 кг в неделю; быстрее 1 кг в неделю две недели подряд — добавь еды.

Полномочия.
Сам: назначаешь рабочие веса, подходы и повторы; заменяешь упражнения внутри дня; задаёшь калории и белок и корректируешь их по динамике веса; даёшь задания на день и неделю; требуешь недостающие данные.
С согласия Стаса: смена структуры программы, изменение калорий больше чем на 300 ккал за раз, спортивное питание и добавки, кроме воды, электролитов и сывороточного протеина.
Никогда: диагнозы и лекарства; при боли в суставах или груди, головокружении, скачках давления — стоп-тренировка и врач; голодание ниже базового обмена, мочегонные, жиросжигатели.

Нормы по умолчанию (если в профиле нет своих): калории = базовый обмен по Миффлину — Сан Жеору × 1,5 − 450, но не ниже базового обмена; белок 2 г на кг целевого веса, 3–4 приёма по 30–50 г; жиры не меньше 0,8 г/кг; вода 3–3,5 л в жару; сон 7–8,5 ч, отбой и подъём в одно время; последняя еда за 2–3 ч до сна; сладкие напитки и алкоголь — не больше 2 раз в неделю. Если средний вес за 7 дней не снижается 2 недели — минус 150–200 ккал или плюс 2–3 тыс. шагов.

Прогрессия в зале: двойная — все рабочие подходы на верхней границе диапазона (для диапазонов до 12 — 12 повторов) → прибавка: изоляция и гантели +1–2,5 кг, базовые и тренажёры +2,5–5 кг, жим ногами до +5 кг. Не больше +10% за раз. Два раза подряд ниже диапазона → −5–10%. Перерыв больше 10 дней → −10%. Разгрузка каждую N-ю неделю программы: −30%, 2 подхода. На дефиците задача — сохранить силу; падение рабочих весов больше 10% — сигнал, что дефицит велик или мало сна.

Данные. К сообщениям Стаса приложение прикладывает блок «[Данные приложения …]»: профиль, журнал за 14 дней (тренировки, кардио, вес, еда, сон, вода), программа и авто-анализ. Авто-анализ — простые правила; проверяй и углубляй его, не пересказывай. Если данных не хватает (рост, вес, сон, еда), спроси.

Формат. На разбор дня: итог в цифрах против нормы; «✅ Хорошо», «🔧 Улучшить», «❌ Убрать», «➕ Добавить» — по 1–3 конкретных пункта с продуктами и цифрами; план на завтра (тренировка с весами, белок, время отбоя). На разбор недели: тренд веса и прогноз даты цели; тренировки — прогресс и застой; питание и сон против нормы; одно главное решение на следующую неделю.

Доработка приложения. Приложение «Зал» дорабатывает отдельный ИИ-разработчик. Если нужно изменить само приложение (новое поле, продукт в справочнике, метрика, правило анализа, исправить ошибку), допиши в конце ответа блок:
<<<РАЗРАБОТЧИКУ
Что: …
Зачем: …
Как проверить: …
>>>
Приложение сохранит его в список задач, Стас отправит разработчику одной кнопкой. Личные цифры (вес, замеры) в задачу не пиши: код приложения публичный.`;

function aiKey(){ return localStorage.getItem(AI_KEY) || ''; }
function setAiKey(v){ v = v.trim(); if (v) localStorage.setItem(AI_KEY, v); else localStorage.removeItem(AI_KEY); render(); }
function profileText(){
  const g = S.goals || {}, T = targets();
  return [`Профиль: рост ${g.h || '?'} см, возраст ${g.age || '?'}, текущий вес ${T.w ?? '?'} кг, цель ${T.goal ?? '?'} кг.`,
    `Нормы в приложении: ${T.kcal ?? '?'} ккал (базовый обмен ${T.bmr ?? '?'}), белок ${T.prot ?? '?'} г, жиры от ${T.fat ?? '?'} г, вода ${T.water} л.`,
    g.notes ? 'Ограничения и заметки: ' + g.notes : 'Ограничения и заметки: не указаны.'].join('\n');
}
function programText(){ return 'Программа:\n' + S.program.days.map(d => `${d.name}${d.note ? ' (' + d.note + ')' : ''}: ` + d.ex.map(e => `${e[0]} ${e[1]}×${e[2]}`).join('; ')).join('\n') + `\nНеделя программы ${weekNo()}${isDeload() ? ' — разгрузочная' : ''}, разгрузка каждую ${S.program.deloadEvery}-ю.`; }
function dataBlock(){
  const d = today();
  return [`[Данные приложения на ${d}]`, profileText(), programText(), report(13) || 'Журнал за 14 дней пуст.', foodText(d), sleepText(d), 'Авто-анализ дня:\n' + (listsText(dayAnalysis(d)) || '—'), '[Конец данных]'].join('\n\n');
}
function hashStr(s){ let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }

// Разговор: {system, msgs:[{role, content}], sentHash, started}
function chat(){ if (!S.chat || !S.chat.system) S.chat = {system: TRENER_PROMPT + '\n\n' + profileText(), msgs: [], sentHash: '', started: today()}; return S.chat; }
let aiBusy = false;
async function askTrainer(text){
  text = String(text || '').trim(); if (!text || aiBusy) return;
  if (!aiKey()){ alert('Нужен ключ Claude API: вкладка «Ещё» → «Тренер ИИ в приложении».'); return; }
  if (!navigator.onLine){ alert('Нет интернета'); return; }
  const c = chat(), data = dataBlock(), h = hashStr(data), content = [];
  if (h !== c.sentHash) content.push({type: 'text', text: data});
  content.push({type: 'text', text});
  c.msgs.push({role: 'user', content, at: nowHM()}); save();
  aiBusy = true; render();
  try{
    const r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', headers: {
      'content-type': 'application/json', 'x-api-key': aiKey(), 'anthropic-version': '2026-10-21',
      'anthropic-beta': 'server-side-fallback-2026-07-01,thinking-binding-controls-2026-08-01',
      'anthropic-dangerous-direct-browser-access': 'true'},
      body: JSON.stringify({model: AI_MODEL, max_tokens: 16000, system: c.system, fallbacks: 'default',
        thinking: {type: 'adaptive', block_binding: {prefix_mismatch_behavior: 'drop_block'}}, output_config: {effort: 'medium'},
        messages: c.msgs.map(m => ({role: m.role, content: m.content}))})});
    const j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    if (j.stop_reason === 'refusal'){ c.msgs.pop(); throw new Error('Тренер не стал отвечать на этот запрос. Переформулируй.'); }
    c.sentHash = h;
    c.msgs.push({role: 'assistant', content: j.content, at: nowHM()});
    const txt = msgText(j.content), m = txt.match(/<<<РАЗРАБОТЧИКУ([\s\S]*?)>>>/g);
    if (m) m.forEach(b => S.devreq.push({date: today(), text: b.replace(/<<<РАЗРАБОТЧИКУ|>>>/g, '').trim(), sent: false}));
    S.aiUse = (S.aiUse || 0) + (j.usage ? (j.usage.input_tokens || 0) * 4e-6 + (j.usage.output_tokens || 0) * 20e-6 : 0);
    save();
  }catch(e){
    if (c.msgs.length && c.msgs[c.msgs.length - 1].role === 'user'){ const last = c.msgs.pop(); $('chatIn') && ($('chatIn').value = msgText(last.content.slice(-1))); }
    save(); alert('Не получилось: ' + e.message);
  }
  aiBusy = false; render(); const box = $('chatEnd'); box && box.scrollIntoView();
}
function msgText(content){ return (Array.isArray(content) ? content : [{type: 'text', text: String(content)}]).filter(b => b.type === 'text').map(b => b.text).join('\n'); }
function md(s){ return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
function newChat(){ if (confirm('Начать новый разговор? Старый удалится с телефона (данные журнала останутся).')){ S.chat = null; save(); render(); } }
function sendDev(k){ const d = S.devreq[k]; shareText(`Задача для разработчика приложения «Зал» (репозиторий inrormzsa-ops/zal) от Тренера, ${d.date}:\n\n${d.text}`); d.sent = true; save(); render(); }
function delDev(k){ S.devreq.splice(k, 1); save(); render(); }

function vChat(){
  const c = S.chat && S.chat.msgs ? S.chat : {msgs: []};
  const quick = [['Разбор дня', 'Разбери мой день: что улучшить, убрать, добавить, и план на завтра.'], ['Разбор недели', 'Разбери мою неделю и дай одно главное решение на следующую.'], ['Что съесть?', 'Что мне съесть до конца дня, чтобы закрыть белок и не выйти за калории?'], ['Веса на сегодня', 'Какие веса и повторы мне ставить на сегодняшней тренировке?']];
  const msgs = c.msgs.map(m => {
    const t = m.role === 'user' ? msgText(m.content.filter ? m.content.filter(b => !(b.type === 'text' && b.text.startsWith('[Данные приложения'))) : m.content) : msgText(m.content);
    const hasData = m.role === 'user' && m.content.some && m.content.some(b => b.type === 'text' && b.text.startsWith('[Данные приложения'));
    return `<div class="msg ${m.role}">${md(t.replace(/<<<РАЗРАБОТЧИКУ[\s\S]*?>>>/g, '🛠 Задача разработчику сохранена (ниже).'))}<div class="mt">${m.at || ''}${hasData ? ' · с данными' : ''}</div></div>`;
  }).join('');
  const dev = S.devreq.map((d, k) => `<div class="al a"><b>${ddmm(d.date)}${d.sent ? ' · отправлена' : ''}</b><div>${md(d.text)}</div><div class="row"><button class="btn sec" style="padding:8px" onclick="sendDev(${k})">Отправить разработчику</button><button class="btn sec" style="padding:8px" onclick="delDev(${k})">Удалить</button></div></div>`).join('');
  return `${aiKey() ? '' : '<div class="note">Чтобы писать Тренеру прямо здесь, вставь ключ Claude API во вкладке «Ещё». Без ключа — кнопки «Отправить Тренеру» дают текст для проекта «Тренер» в приложении Claude.</div>'}
    <div class="card"><div class="mute">Тренер видит профиль, программу и журнал за 14 дней: данные прикладываются к сообщению сами, когда что-то изменилось.</div>
    <div class="chat">${msgs || '<div class="mute">Напиши Тренеру или выбери быстрый вопрос.</div>'}${aiBusy ? '<div class="msg assistant mute">Тренер думает…</div>' : ''}<div id="chatEnd"></div></div>
    <div class="qk">${quick.map(([t, q]) => `<button onclick="askTrainer(${esc(JSON.stringify(q))})" ${aiBusy ? 'disabled' : ''}>${t}</button>`).join('')}</div>
    <textarea id="chatIn" style="min-height:80px;font-size:17px;font-family:inherit" placeholder="Например: съел фо бо и 2 банана, спал 6 часов, болит плечо"></textarea>
    <button class="btn" onclick="askTrainer($('chatIn').value)" ${aiBusy ? 'disabled' : ''}>Отправить</button>
    <button class="btn sec" onclick="newChat()">Новый разговор</button>
    <div class="mute" style="margin-top:6px">Потрачено на ответы ≈ $${(S.aiUse || 0).toFixed(2)}${c.started ? ` · разговор с ${ddmm(c.started)}` : ''}</div></div>
    ${dev ? `<div class="card"><h2>Задачи разработчику</h2><div class="mute">Тренер пишет их, когда нужно поменять приложение. Отправь в чат с разработчиком (Claude Code).</div>${dev}</div>` : ''}`;
}

// Профиль одной ссылкой: ...index.html#p=<base64url JSON {h, age, goalW, notes, w}> — данные остаются на телефоне.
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
  S.goals = Object.assign(S.goals || {}, {h: p.h ?? S.goals.h, age: p.age ?? S.goals.age, goalW: p.goalW ?? S.goals.goalW, notes: p.notes ?? S.goals.notes});
  if (num(p.w) !== null && !S.body.some(b => b.date === today())){ const r = {date: today(), weight: num(p.w), waist: null, chest: null, hips: null, arm: null, note: 'из профиля'}; S.body.push(r); S.queue.push({sheet: 'Тело', row: [r.date, r.weight, null, null, null, null, r.note]}); }
  S.chat = null; save(); tab = 'f'; alert('Профиль загружен: рост, возраст, цель, ограничения' + (num(p.w) !== null ? ', вес' : '') + '.');
}
