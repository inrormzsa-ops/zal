// Вкладки «Питание» (еда, сон, вода, анализ дня) и «Анализ» (день и неделя). Подключается до основного скрипта,
// функции вызываются при отрисовке, когда S, num, esc, $, today уже есть. Личных цифр здесь нет: цели вводятся в приложении.

// Справочник: [название, ед., порция по умолчанию, ккал, Б, Ж, У — на 100 г/мл или на 1 шт, метка]. Средние значения, ориентир.
window.FOODS = [
  ['Рис варёный', 'г', 200, 130, 2.7, 0.3, 28],
  ['Рис бурый варёный', 'г', 200, 112, 2.6, 0.9, 23],
  ['Курица, грудка (сырая)', 'г', 200, 110, 23, 1.5, 0],
  ['Курица, бедро (сырое)', 'г', 200, 180, 18, 12, 0],
  ['Свинина постная (сырая)', 'г', 150, 145, 21, 6.5, 0],
  ['Свинина жирная (сырая)', 'г', 150, 260, 16, 22, 0],
  ['Говядина (сырая)', 'г', 150, 190, 20, 12, 0],
  ['Рыба баса (сырая)', 'г', 200, 90, 15, 3, 0],
  ['Тунец консервированный в воде', 'г', 100, 115, 25, 1, 0],
  ['Креветки (сырые)', 'г', 150, 85, 20, 0.5, 0],
  ['Яйцо', 'шт', 2, 70, 6, 5, 0.5],
  ['Белок яичный', 'шт', 3, 17, 3.6, 0, 0.2],
  ['Тофу', 'г', 150, 76, 8, 4.8, 1.9],
  ['Протеин (1 мерная ложка 30 г)', 'шт', 1, 120, 24, 1.5, 3],
  ['Творог 5%', 'г', 200, 120, 17, 5, 2],
  ['Йогурт натуральный', 'г', 150, 60, 3.5, 3, 5],
  ['Молоко', 'мл', 250, 60, 3.2, 3.2, 4.8],
  ['Овсянка (сухая)', 'г', 60, 370, 13, 7, 60],
  ['Хлеб белый', 'г', 60, 265, 9, 3, 49],
  ['Макароны варёные', 'г', 200, 158, 5.8, 0.9, 31],
  ['Картофель варёный', 'г', 200, 87, 1.9, 0.1, 20],
  ['Батат варёный', 'г', 200, 86, 1.6, 0.1, 20],
  ['Лапша рисовая варёная', 'г', 200, 108, 1.8, 0.2, 24],
  ['Фо бо (суп, порция)', 'шт', 1, 450, 30, 12, 55, 'блюдо'],
  ['Бань ми с мясом', 'шт', 1, 500, 20, 20, 60, 'блюдо'],
  ['Ком там (рис со свининой, порция)', 'шт', 1, 650, 30, 22, 80, 'блюдо'],
  ['Банан', 'шт', 1, 105, 1.3, 0.4, 27],
  ['Манго', 'г', 200, 60, 0.8, 0.4, 15],
  ['Яблоко', 'шт', 1, 80, 0.4, 0.3, 21],
  ['Арбуз', 'г', 300, 30, 0.6, 0.2, 7.5],
  ['Морковь', 'г', 100, 41, 0.9, 0.2, 10, 'овощ'],
  ['Огурец', 'г', 150, 15, 0.7, 0.1, 3.6, 'овощ'],
  ['Помидор', 'г', 150, 18, 0.9, 0.2, 3.9, 'овощ'],
  ['Салат листовой', 'г', 100, 15, 1.4, 0.2, 2.9, 'овощ'],
  ['Брокколи', 'г', 150, 34, 2.8, 0.4, 7, 'овощ'],
  ['Капуста', 'г', 150, 25, 1.3, 0.1, 6, 'овощ'],
  ['Водяной шпинат (рау муонг)', 'г', 150, 20, 2.6, 0.2, 3, 'овощ'],
  ['Авокадо', 'г', 100, 160, 2, 15, 9],
  ['Орехи (кешью)', 'г', 30, 553, 18, 44, 30],
  ['Арахисовая паста', 'г', 20, 590, 25, 50, 20],
  ['Масло растительное (1 ст. л.)', 'шт', 1, 120, 0, 14, 0],
  ['Кофе чёрный', 'шт', 1, 5, 0.3, 0, 0],
  ['Кофе со сгущёнкой (стакан)', 'шт', 1, 150, 3, 4, 24, 'сладкое'],
  ['Сок сахарного тростника (стакан)', 'шт', 1, 180, 0, 0, 45, 'сладкое'],
  ['Кола / сладкая газировка (330 мл)', 'шт', 1, 140, 0, 0, 35, 'сладкое'],
  ['Сладости / выпечка', 'г', 50, 450, 6, 22, 58, 'сладкое'],
  ['Пиво (330 мл)', 'шт', 1, 140, 1.5, 0, 11, 'алкоголь']
];
const FOOD_TAG = {сладкое: 'сладкое', алкоголь: 'алкоголь'};
const pad2 = n => String(n).padStart(2, '0');
function nowHM(){ const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function addDays(d, n){ const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
function ddmm(d){ return d.slice(8, 10) + '.' + d.slice(5, 7); }
function r0(x){ return Math.round(x); }
function r1(x){ return Math.round(x * 10) / 10; }

// Цели и нормы: рост, возраст и цель вводятся в приложении; текущий вес берётся из вкладки «Тело».
function curW(){ const b = [...S.body].reverse().find(x => num(x.weight) !== null); return b ? num(b.weight) : null; }
function targets(){
  const g = S.goals || {}, w = curW(), h = num(g.h), a = num(g.age), goal = num(g.goalW);
  let bmr = null, kcal = num(g.kcal);
  if (w && h && a){ bmr = r0(10 * w + 6.25 * h - 5 * a + 5); if (kcal === null) kcal = Math.max(bmr, Math.round((bmr * 1.5 - 450) / 50) * 50); }
  const base = goal || w;
  return {kcal, bmr, prot: num(g.prot) ?? (base ? r0(base * 2) : null), fat: base ? Math.max(60, r0(base * 0.8)) : null, water: 3, sleep: [7, 8.5], goal, w};
}

// Еда
function foodOf(d){ return S.food.filter(x => x.date === d).sort((a, b) => a.time < b.time ? -1 : 1); }
function sumF(list){ return list.reduce((s, x) => ({kcal: s.kcal + (x.kcal || 0), p: s.p + (x.p || 0), f: s.f + (x.f || 0), c: s.c + (x.c || 0), unk: s.unk + (x.kcal == null ? 1 : 0)}), {kcal: 0, p: 0, f: 0, c: 0, unk: 0}); }
function findFood(name){ const n = norm(name); return FOODS.find(f => norm(f[0]) === n) || null; }
function calcFood(name, qty){
  const f = findFood(name); if (!f) return null;
  const q = num(qty) ?? f[2], k = f[1] === 'шт' ? q : q / 100;
  return {qty: q, unit: f[1], kcal: r0(f[3] * k), p: r1(f[4] * k), f: r1(f[5] * k), c: r1(f[6] * k), tag: f[7] || ''};
}
let foodDate = null;
function fDate(){ return foodDate || today(); }
function onFoodName(v){ const f = findFood(v); const q = $('fq'); if (f){ q.placeholder = f[2] + ' ' + f[1]; $('fk').placeholder = 'посчитаю'; $('fp').placeholder = 'посчитаю'; } else { q.placeholder = 'кол-во'; $('fk').placeholder = 'ккал'; $('fp').placeholder = 'белок, г'; } foodPreview(); }
function foodPreview(){ const c = calcFood($('fn').value, $('fq').value); $('fprev').textContent = c ? `≈ ${c.kcal} ккал · Б ${c.p} · Ж ${c.f} · У ${c.c}` : ($('fn').value.trim() ? 'Нет в справочнике: впиши ккал и белок, если знаешь' : ''); }
function addFood(){
  const name = $('fn').value.trim(); if (!name){ alert('Что съел?'); return; }
  const c = calcFood(name, $('fq').value), kc = num($('fk').value), pr = num($('fp').value);
  const it = {date: fDate(), time: $('ft').value || nowHM(), name, qty: c ? c.qty : num($('fq').value), unit: c ? c.unit : '',
    kcal: kc ?? (c ? c.kcal : null), p: pr ?? (c ? c.p : null), f: c ? c.f : null, c: c ? c.c : null, tag: c ? c.tag : ''};
  S.food.push(it);
  S.queue.push({sheet: 'Питание', row: [it.date, it.time, it.name, it.qty, it.unit, it.kcal, it.p, it.f, it.c]});
  save(); render(); sync();
}
function delFood(k){ const list = foodOf(fDate()), it = list[k]; if (!it || !confirm('Удалить «' + it.name + '»?')) return; S.food.splice(S.food.indexOf(it), 1); save(); render(); }
function repeatFood(d){ const src = foodOf(d); if (!src.length){ alert('В тот день записей нет'); return; } src.forEach(x => S.food.push(Object.assign({}, x, {date: fDate()}))); src.forEach(x => S.queue.push({sheet: 'Питание', row: [fDate(), x.time, x.name, x.qty, x.unit, x.kcal, x.p, x.f, x.c]})); save(); render(); sync(); }

// Сон, энергия, вода: запись за дату = ночь перед этим днём + сам день.
function dayLog(d, make){ return S.daylog[d] || (make ? (S.daylog[d] = {bed: '', wake: '', q: '', energy: '', water: 0}) : {bed: '', wake: '', q: '', energy: '', water: 0}); }
function sleepH(l){ if (!l || !l.bed || !l.wake) return null; const [bh, bm] = l.bed.split(':').map(Number), [wh, wm] = l.wake.split(':').map(Number); let m = wh * 60 + wm - (bh * 60 + bm); if (m <= 0) m += 1440; return r1(m / 60); }
function setLog(k, v){ const l = dayLog(fDate(), true); l[k] = v; save(); const h = sleepH(l); if ($('slh')) $('slh').textContent = h === null ? '' : `Сон: ${h} ч`; }
function addWater(x){ const l = dayLog(fDate(), true); l.water = Math.max(0, r1((num(l.water) || 0) + x)); save(); render(); }
function sendDay(){ const d = fDate(), l = dayLog(d); S.queue.push({sheet: 'Сон', row: [d, l.bed, l.wake, sleepH(l), num(l.q), num(l.energy), num(l.water)]}); save(); sync(); alert('Сон и вода за ' + ddmm(d) + ' сохранены'); }

// Анализ дня: правила; глубокий разбор делает Тренер (проект в Claude) по отчёту.
function dayAnalysis(d){
  const T = targets(), F = foodOf(d), s = sumF(F), l = S.daylog[d] || {}, h = sleepH(l), water = num(l.water) || 0;
  const wk = S.workouts.filter(w => w.date === d), cardio = S.cardio.filter(c => c.date === d), km = cardio.reduce((a, c) => a + (num(c.km) || 0), 0);
  const meals = new Set(F.map(x => x.time.slice(0, 2))).size, sweets = F.filter(x => x.tag === 'сладкое' || x.tag === 'алкоголь'), veg = F.filter(x => x.tag === 'овощ').reduce((a, x) => a + (num(x.qty) || 0), 0);
  const good = [], fix = [], drop = [], add = [];
  if (!F.length) fix.push('Еда не записана: без записи не видно дефицит и белок.');
  else {
    const open = d === today() && new Date().getHours() < 20;
    if (T.kcal && open){
      const left = T.kcal - s.kcal;
      if (left < -150) fix.push(`Уже ${r0(s.kcal)} ккал при норме ${T.kcal}: до конца дня только овощи и белок.`);
      else add.push(`Осталось на сегодня: ${r0(Math.max(0, left))} ккал${T.prot ? `, белка ${r0(Math.max(0, T.prot - s.p))} г` : ''}.`);
    } else if (T.kcal){
      const diff = s.kcal - T.kcal;
      if (T.bmr && s.kcal < T.bmr * 0.9 && F.length >= 2) fix.push(`Слишком мало: ${r0(s.kcal)} ккал при базовом обмене ${T.bmr}. Уйдут мышцы, упадёт сила: добавь ${r0(T.kcal - s.kcal)} ккал.`);
      else if (diff > 150) fix.push(`Перебор: ${r0(s.kcal)} ккал при норме ${T.kcal} (+${r0(diff)}).`);
      else if (diff >= -250) good.push(`Калории в норме: ${r0(s.kcal)} из ${T.kcal}.`);
      else add.push(`Недобор ${r0(-diff)} ккал до нормы ${T.kcal}: лучше белком и рисом вокруг тренировки.`);
    } else add.push('Задай рост и возраст в «Целях» ниже: посчитаю норму калорий.');
    if (T.prot && !open){
      if (s.p >= T.prot * 0.9) good.push(`Белок ${r0(s.p)} г из ${T.prot}.`);
      else add.push(`Белка ${r0(s.p)} г из ${T.prot}: не хватает ${r0(T.prot - s.p)} г. Это ≈ ${r0((T.prot - s.p) / 23 * 100)} г куриной грудки, или ${Math.ceil((T.prot - s.p) / 24)} порц. протеина, или рыба баса ${r0((T.prot - s.p) / 15 * 100)} г.`);
    }
    if (s.unk) fix.push(`${s.unk} поз. без калорий: впиши ккал или выбери из справочника.`);
    if (sweets.length) drop.push(`${sweets.map(x => x.name.replace(/ \(.*\)/, '')).join(', ')}: ${r0(sweets.reduce((a, x) => a + (x.kcal || 0), 0))} ккал без пользы.`);
    if (!open && meals < 3 && T.prot && s.p < T.prot * 0.9) add.push(`Приёмов пищи ${meals}: сделай 3–4 по 30–50 г белка, так белок усвоится лучше.`);
    if (veg < 300 && !open) add.push(`Овощей ${r0(veg)} г: добери до 300–400 г (рау муонг, огурец, капуста) для сытости на дефиците.`);
    else if (veg >= 300) good.push(`Овощи ${r0(veg)} г.`);
    const next = S.daylog[addDays(d, 1)], lastT = F[F.length - 1].time;
    if (next && next.bed){ const gap = sleepH({bed: lastT, wake: next.bed}); if (gap !== null && gap < 2) fix.push(`Последняя еда в ${lastT}, отбой в ${next.bed}: ешь за 2–3 часа до сна.`); }
  }
  if (h === null) fix.push('Сон не записан: укажи, когда лёг и встал.');
  else if (h < T.sleep[0]) fix.push(`Сон ${h} ч, меньше 7: падают сила и контроль аппетита. Отбой на 30–60 мин раньше.`);
  else if (h > 9.5) fix.push(`Сон ${h} ч, это много: проверь качество сна и режим.`);
  else good.push(`Сон ${h} ч.`);
  if (num(l.energy) !== null && num(l.energy) <= 2) fix.push('Энергия низкая: проверь сон, калории и воду.');
  if (water >= T.water) good.push(`Вода ${water} л.`);
  else if (d !== today() || new Date().getHours() >= 18) add.push(`Воды ${water} л: в жару нужно ${T.water}–3,5 л, ещё ${r1(T.water - water)} л.`);
  const wd = new Date(d + 'T12:00:00').getDay();
  if (wk.length) good.push(`Тренировка: ${wk.reduce((a, w) => a + w.items.length, 0)} упр.`);
  else if (wd !== 0 && (d !== today() || new Date().getHours() >= 21)) fix.push('Тренировка по плану не записана.');
  if (km >= 3) good.push(`Ходьба/кардио ${r1(km)} км.`); else if (d !== today() || new Date().getHours() >= 18) add.push(`Кардио ${r1(km)} км: ходьба 30 мин (≈3 км) каждый день.`);
  return {d, T, s, h, water, meals, wk, km, good, fix, drop, add};
}
function listsHtml(a){
  const L = (t, cls, arr) => arr.length ? `<div class="al ${cls}"><b>${t}</b><ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  return L('✅ Хорошо', 'g', a.good) + L('🔧 Улучшить', 'f', a.fix) + L('❌ Убрать', 'd', a.drop) + L('➕ Добавить', 'a', a.add) || '<div class="mute">Пока нечего анализировать.</div>';
}
function bar(v, t, label, unit){ if (!t) return `<div class="mute">${label}: ${r0(v)} ${unit}</div>`; const p = Math.min(100, v / t * 100); return `<div class="pb"><span>${label} ${r0(v)} / ${t} ${unit}</span><i style="width:${p}%;background:${v > t * 1.08 ? 'var(--warn)' : 'var(--ok)'}"></i></div>`; }

function vFood(){
  const d = fDate(), F = foodOf(d), a = dayAnalysis(d), T = a.T, l = dayLog(d), g = S.goals;
  const rows = F.map((x, k) => `<tr><td>${esc(x.time)}</td><td>${esc(x.name)}${x.qty != null ? ` · ${x.qty}${x.unit === 'шт' ? ' шт' : x.unit ? ' ' + x.unit : ''}` : ''}</td><td>${x.kcal ?? '?'}</td><td>${x.p ?? '?'}</td><td><button class="x" onclick="delFood(${k})">×</button></td></tr>`).join('');
  const sel = (k, t) => `<div><label>${t}</label><select onchange="setLog('${k}',this.value)"><option value="">—</option>${[1,2,3,4,5].map(n => `<option ${String(l[k]) === String(n) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
  return `<div class="card"><div class="row"><div><label>Дата</label><input type="date" value="${d}" max="${today()}" onchange="foodDate=this.value||today();render()"></div></div></div>
    <div class="card"><h2>Сон и вода</h2><div class="mute">Ночь перед этим днём</div>
    <div class="grid2"><div><label>Лёг</label><input type="time" value="${esc(l.bed)}" onchange="setLog('bed',this.value)"></div><div><label>Встал</label><input type="time" value="${esc(l.wake)}" onchange="setLog('wake',this.value)"></div>
    ${sel('q', 'Качество сна, 1–5')}${sel('energy', 'Энергия, 1–5')}</div><div class="last" id="slh">${a.h === null ? '' : `Сон: ${a.h} ч`}</div>
    <label>Вода: <b>${num(l.water) || 0} л</b> из ${T.water}</label><div class="row"><button class="btn sec" style="padding:10px" onclick="addWater(0.25)">+ стакан</button><button class="btn sec" style="padding:10px" onclick="addWater(0.5)">+ 0,5 л</button><button class="btn sec" style="padding:10px" onclick="addWater(-0.25)">−</button></div>
    <button class="btn sec" onclick="sendDay()">Сохранить сон и воду</button></div>
    <div class="card"><h2>Еда</h2>
    <label>Что</label><input id="fn" list="foods" placeholder="начни писать: рис, курица, яйцо…" oninput="onFoodName(this.value)"><datalist id="foods">${FOODS.map(f => `<option value="${esc(f[0])}">`).join('')}</datalist>
    <div class="grid2"><div><label>Сколько</label><input id="fq" inputmode="decimal" placeholder="кол-во" oninput="foodPreview()"></div><div><label>Время</label><input id="ft" type="time" value="${nowHM()}"></div>
    <div><label>Ккал (если знаешь)</label><input id="fk" inputmode="decimal" placeholder="ккал"></div><div><label>Белок, г</label><input id="fp" inputmode="decimal" placeholder="белок, г"></div></div>
    <div class="mute" id="fprev"></div><button class="btn" onclick="addFood()">+ Добавить</button>
    ${F.length ? `<table style="margin-top:8px"><tr class="mute"><td>время</td><td>что</td><td>ккал</td><td>Б</td><td></td></tr>${rows}</table>` : `<button class="btn sec" onclick="repeatFood('${addDays(d, -1)}')">Повторить еду за вчера</button>`}</div>
    <div class="card"><h2>Итог дня</h2>${bar(a.s.kcal, T.kcal, 'Ккал', '')}${bar(a.s.p, T.prot, 'Белок', 'г')}${bar(a.s.f, T.fat, 'Жиры', 'г')}<div class="mute">Углеводы ${r0(a.s.c)} г · приёмов пищи ${a.meals}</div></div>
    <div class="card"><h2>Анализ и рекомендации на день</h2>${listsHtml(a)}
    <button class="btn" onclick="shareText(dayText('${d}'))">Отправить Тренеру (день)</button></div>
    <div class="card"><details ${T.kcal ? '' : 'open'}><summary><b>Цели и нормы</b> <span class="mute">${T.kcal ? `${T.kcal} ккал · белок ${T.prot} г` : 'не заданы'}</span></summary>
    <div class="grid2"><div><label>Рост, см</label><input inputmode="numeric" value="${esc(g.h ?? '')}" onchange="S.goals.h=this.value;save();render()"></div><div><label>Возраст</label><input inputmode="numeric" value="${esc(g.age ?? '')}" onchange="S.goals.age=this.value;save();render()"></div>
    <div><label>Цель, кг</label><input inputmode="decimal" value="${esc(g.goalW ?? '')}" onchange="S.goals.goalW=this.value;save();render()"></div><div><label>Текущий вес</label><input disabled value="${T.w ?? 'внеси в «Тело»'}"></div>
    <div><label>Ккал вручную</label><input inputmode="numeric" placeholder="${T.kcal ?? 'авто'}" value="${esc(g.kcal ?? '')}" onchange="S.goals.kcal=this.value;save();render()"></div><div><label>Белок вручную, г</label><input inputmode="numeric" placeholder="${T.prot ?? 'авто'}" value="${esc(g.prot ?? '')}" onchange="S.goals.prot=this.value;save();render()"></div></div>
    <label>Ограничения и заметки для Тренера</label><textarea style="min-height:70px;font-size:15px;font-family:inherit" onchange="S.goals.notes=this.value;S.chat=null;save()">${esc(g.notes ?? '')}</textarea>
    <div class="mute">Норма: базовый обмен (Миффлин — Сан Жеор) × 1,5 − 450 ккал, но не ниже базового обмена. Белок 2 г на кг цели. Если Тренер даст свои цифры, впиши их вручную.</div></details></div>`;
}

// Анализ за неделю (7 дней по дату включительно)
function maxW(it){ const ws = it.sets.map(s => num(s.w)).filter(w => w !== null); return ws.length ? Math.max(...ws) : null; }
function vol(ws){ return ws.reduce((a, w) => a + w.items.reduce((b, e) => b + e.sets.reduce((c, s) => c + (num(s.w) || 0) * (num(s.r) || 0), 0), 0), 0); }
function weekAnalysis(end){
  const from = addDays(end, -6), pFrom = addDays(end, -13), pEnd = addDays(end, -7), inW = x => x.date >= from && x.date <= end, inP = x => x.date >= pFrom && x.date <= pEnd;
  const T = targets(), W = S.workouts.filter(inW), P = S.workouts.filter(inP), dates = Array.from({length: 7}, (_, i) => addDays(from, i));
  const up = [], same = [], down = [];
  W.forEach(w => w.items.forEach(e => {
    const prev = [...S.workouts].reverse().find(x => x.date < w.date && x.items.some(i => i.name === e.name)); if (!prev) return;
    const a = maxW(e), b = maxW(prev.items.find(i => i.name === e.name)); if (a === null || b === null) return;
    (a > b ? up : a < b ? down : same).push(`${e.name} ${b}→${a}`);
  }));
  const C = S.cardio.filter(inW), km = C.reduce((a, c) => a + (num(c.km) || 0), 0), cmin = C.reduce((a, c) => a + (num(c.min) || 0), 0);
  const fd = dates.filter(d => foodOf(d).length && !(d === today() && new Date().getHours() < 20 && dates.some(x => x !== d && foodOf(x).length))), fs = fd.map(d => sumF(foodOf(d))), avg = k => fs.length ? fs.reduce((a, s) => a + s[k], 0) / fs.length : 0;
  const sl = dates.map(d => sleepH(S.daylog[d])).filter(h => h !== null), sAvg = sl.length ? r1(sl.reduce((a, b) => a + b, 0) / sl.length) : null;
  const wa = dates.map(d => num(S.daylog[d]?.water)).filter(x => x), wAvg = wa.length ? r1(wa.reduce((a, b) => a + b, 0) / wa.length) : null;
  const sweets = S.food.filter(x => inW(x) && (x.tag === 'сладкое' || x.tag === 'алкоголь')).length;
  const bw = arr => { const v = arr.map(b => num(b.weight)).filter(x => x !== null); return v.length ? r1(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const bNow = bw(S.body.filter(inW)), bPrev = bw(S.body.filter(inP)), rate = bNow !== null && bPrev !== null ? r1(bPrev - bNow) : null;
  let eta = '';
  if (T.goal && bNow !== null && rate > 0) eta = `при темпе ${rate} кг/нед цель ${T.goal} кг ≈ ${ddmm(addDays(end, Math.ceil((bNow - T.goal) / rate * 7)))}`;
  const nW = new Set(W.map(w => w.date)).size, good = [], fix = [], drop = [], add = [];
  if (nW >= 5) good.push(`Тренировок ${nW} из 6.`); else fix.push(`Тренировок ${nW} из 6: план — 6, минимум 5. Пропуски ставь на вечер того же дня.`);
  if (up.length) good.push(`Прогресс в весе: ${up.length} упр. (${up.slice(0, 3).join(', ')}${up.length > 3 ? '…' : ''}).`);
  if (down.length) fix.push(`Вес упал: ${down.slice(0, 3).join(', ')}. На дефиците держим силу: проверь сон и белок.`);
  if (same.length > up.length + 2) add.push('Много упражнений без прибавки: добирай повторы до верха диапазона, тогда пойдёт рост веса.');
  const v1 = vol(W), v0 = vol(P); if (v0 && v1 < v0 * 0.85) fix.push(`Объём −${r0((1 - v1 / v0) * 100)}% к прошлой неделе.`);
  if (km >= 18) good.push(`Кардио ${r1(km)} км за неделю.`); else add.push(`Кардио ${r1(km)} км: цель ≥ 20 км ходьбы в неделю (≈30 мин в день).`);
  if (fd.length < 5) fix.push(`Еда записана ${fd.length} дн. из 7: без записи Тренер не видит дефицит.`);
  if (fs.length && T.kcal){ const k = avg('kcal'); if (k > T.kcal + 150) fix.push(`Средние ккал ${r0(k)} при норме ${T.kcal}.`); else if (T.bmr && k < T.bmr) fix.push(`Средние ккал ${r0(k)} ниже базового обмена ${T.bmr}: так теряются мышцы.`); else good.push(`Средние ккал ${r0(k)} (норма ${T.kcal}).`); }
  if (fs.length && T.prot){ const p = avg('p'); if (p < T.prot * 0.9) add.push(`Белок в среднем ${r0(p)} г из ${T.prot}: +1 белковый приём в день.`); else good.push(`Белок в среднем ${r0(p)} г.`); }
  if (sweets > 2) drop.push(`Сладкие напитки, сладости, алкоголь: ${sweets} раз за неделю (цель ≤ 2).`);
  if (sAvg === null) fix.push('Сон не записан ни разу.'); else if (sAvg < 7) fix.push(`Сон в среднем ${sAvg} ч: цель 7–8,5. Отбой в одно время.`); else good.push(`Сон в среднем ${sAvg} ч.`);
  if (wAvg !== null && wAvg < 3) add.push(`Вода в среднем ${wAvg} л: цель 3–3,5 л.`);
  if (rate !== null){
    if (rate > 1) fix.push(`Вес −${rate} кг за неделю, это слишком быстро: +150–200 ккал, чтобы не терять мышцы.`);
    else if (rate >= 0.3) good.push(`Вес −${rate} кг за неделю: темп правильный.`);
    else fix.push(`Вес ${rate <= 0 ? 'не снижается' : 'снижается медленно'} (${bPrev}→${bNow}): −150–200 ккал или +2–3 тыс. шагов. Решение — за Тренером.`);
  } else add.push('Взвешивайся 3+ раза в неделю утром натощак: нужен средний вес за неделю.');
  return {from, end, nW, up, same, down, km, cmin, fd: fd.length, kcal: avg('kcal'), p: avg('p'), sAvg, wAvg, sweets, bNow, bPrev, rate, eta, T, good, fix, drop, add};
}

let anMode = 'd', anDate = null;
function vAnalysis(){
  const d = anDate || today();
  const head = `<div class="card"><div class="row"><button class="btn ${anMode === 'd' ? '' : 'sec'}" style="padding:10px" onclick="anMode='d';render()">День</button><button class="btn ${anMode === 'w' ? '' : 'sec'}" style="padding:10px" onclick="anMode='w';render()">Неделя</button></div>
    <label>${anMode === 'd' ? 'Дата' : 'Неделя по дату'}</label><input type="date" value="${d}" max="${today()}" onchange="anDate=this.value||today();render()"></div>`;
  if (anMode === 'd'){
    const a = dayAnalysis(d), T = a.T;
    return head + `<div class="card"><h2>${ddmm(d)}: итог</h2><table>
      <tr><td>Еда</td><td>${r0(a.s.kcal)}${T.kcal ? ' / ' + T.kcal : ''} ккал · Б ${r0(a.s.p)}${T.prot ? ' / ' + T.prot : ''} · Ж ${r0(a.s.f)} · У ${r0(a.s.c)}</td></tr>
      <tr><td>Сон</td><td>${a.h ?? '—'} ч</td></tr><tr><td>Вода</td><td>${a.water} л</td></tr>
      <tr><td>Зал</td><td>${a.wk.length ? a.wk.map(w => esc(w.day)).join(', ') : '—'}</td></tr><tr><td>Кардио</td><td>${r1(a.km)} км</td></tr></table></div>
      <div class="card"><h2>Что улучшить, убрать, добавить</h2>${listsHtml(a)}</div>
      <button class="btn" onclick="shareText(dayText('${d}'))">Отправить Тренеру на разбор</button>`;
  }
  const w = weekAnalysis(d), T = w.T;
  return head + `<div class="card"><h2>Неделя ${ddmm(w.from)} — ${ddmm(w.end)}</h2><table>
    <tr><td>Зал</td><td>${w.nW} из 6 · прогресс ${w.up.length}, стоят ${w.same.length}, упали ${w.down.length}</td></tr>
    <tr><td>Кардио</td><td>${r1(w.km)} км, ${r0(w.cmin)} мин</td></tr>
    <tr><td>Еда</td><td>${w.fd ? `${r0(w.kcal)} ккал, Б ${r0(w.p)} г в среднем (${w.fd} дн.)` : 'не записана'}</td></tr>
    <tr><td>Сон</td><td>${w.sAvg ?? '—'} ч в среднем</td></tr><tr><td>Вода</td><td>${w.wAvg ?? '—'} л в среднем</td></tr>
    <tr><td>Вес</td><td>${w.bNow ?? '—'}${w.bPrev !== null ? ` (было ${w.bPrev})` : ''}${T.goal ? ` · цель ${T.goal}` : ''}</td></tr></table>
    ${w.eta ? `<div class="hint">${esc(w.eta)}</div>` : ''}</div>
    <div class="card"><h2>Что улучшить, убрать, добавить</h2>${listsHtml(w)}</div>
    <button class="btn" onclick="shareText(weekText('${d}'))">Отправить Тренеру на разбор недели</button>`;
}

// Тексты для Тренера (проект «Тренер» в Claude)
function listsText(a){ return [['Хорошо', a.good], ['Улучшить', a.fix], ['Убрать', a.drop], ['Добавить', a.add]].filter(x => x[1].length).map(([t, l]) => t + ':\n' + l.map(x => '- ' + x).join('\n')).join('\n'); }
function foodText(d){ const F = foodOf(d); if (!F.length) return 'Еда: не записана'; const s = sumF(F); return 'Еда:\n' + F.map(x => `- ${x.time} ${x.name}${x.qty != null ? ' ' + x.qty + (x.unit ? ' ' + x.unit : '') : ''}: ${x.kcal ?? '?'} ккал, Б ${x.p ?? '?'}`).join('\n') + `\nИтого: ${r0(s.kcal)} ккал, Б ${r0(s.p)}, Ж ${r0(s.f)}, У ${r0(s.c)}`; }
function sleepText(d){ const l = S.daylog[d]; return l && (l.bed || l.wake || l.q || l.energy || num(l.water)) ? `Сон: лёг ${l.bed || '?'}, встал ${l.wake || '?'} (${sleepH(l) ?? '?'} ч), качество ${l.q || '?'}/5, энергия ${l.energy || '?'}/5, вода ${num(l.water) || 0} л` : 'Сон и вода: не записаны'; }
function goalsText(){ const T = targets(); return `Цели: ${T.goal ? 'вес ' + T.goal + ' кг' : 'вес не задан'}; норма ${T.kcal ?? '?'} ккал, белок ${T.prot ?? '?'} г; текущий вес ${T.w ?? '?'} кг`; }
function dayText(d){ const a = dayAnalysis(d); return [`Тренер, разбор дня ${ddmm(d)}`, goalsText(), sleepText(d), foodText(d), report(0, d).split('\n').slice(1).join('\n').trim(), 'Авто-анализ приложения:\n' + listsText(a)].filter(Boolean).join('\n\n'); }
function weekText(d){ const w = weekAnalysis(d), dates = Array.from({length: 7}, (_, i) => addDays(w.from, i));
  return [`Тренер, разбор недели ${ddmm(w.from)} — ${ddmm(w.end)}`, goalsText(),
    `Сводка: зал ${w.nW}/6, прогресс ${w.up.length}, стоят ${w.same.length}, упали ${w.down.length}; кардио ${r1(w.km)} км; еда ${w.fd} дн., ${r0(w.kcal)} ккал, Б ${r0(w.p)} г в ср.; сон ${w.sAvg ?? '?'} ч; вода ${w.wAvg ?? '?'} л; вес ${w.bPrev ?? '?'} → ${w.bNow ?? '?'}${w.eta ? '; ' + w.eta : ''}`,
    'По дням:\n' + dates.filter(d => foodOf(d).length || S.daylog[d]).map(d => `${ddmm(d)} · ${sleepText(d)} · ${(s => `${r0(s.kcal)} ккал, Б ${r0(s.p)}`)(sumF(foodOf(d)))}`).join('\n'),
    report(6, d).split('\n').slice(1).join('\n').trim(), 'Авто-анализ приложения:\n' + listsText(w)].filter(Boolean).join('\n\n'); }
