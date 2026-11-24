'use strict';
// Número de WhatsApp da padaria com DDI e DDD, apenas dígitos (ex.: '5531999999999'). Vazio: o cliente escolhe o contato ao abrir o WhatsApp.
const WHATSAPP_NUMBER = '';
const MAX_QTY = 999, MAX_ADDONS = 10;
const products = window.PRODUCTS;
const money = n => Number(n).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const clean = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cats = [['Todos', '✦'], ['Pães e panificação', '🥖'], ['Salgados', '🥟'], ['Lanches', '🍔'], ['Bolos e tortas', '🍰'], ['Doces e sobremesas', '🧁'], ['Bebidas', '🥤']];
const $ = id => document.getElementById(id);
const nav = $('categories'), grid = $('grid');
let active = 'Todos', cart = [];

function escapeHTML(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}
const unitSuffix = u => u === 'kg' ? '/kg' : u === 'L' ? '/L' : '/un.';
const qtyUnit = u => u === 'kg' ? ' un.' : u === 'L' ? ' L' : '';
const priceLabel = u => u === 'kg' ? 'Preço por kg' : u === 'L' ? 'Preço por litro' : 'Preço unitário';

/* Preço unitário efetivo: preço da opção + adicionais (quando houver). */
function effectivePrice(x) {
  if (x.price == null) return null;
  return Math.round((x.price + (x.addonCount || 0) * (x.addonPrice || 0)) * 100) / 100;
}
/* Subtotal = preço unitário × quantidade. Itens por kg usam o peso médio cadastrado (estimativa); sem peso médio, o valor é definido na pesagem. */
function lineTotal(x, q) {
  const price = effectivePrice(x);
  if (price == null) return {text: 'Preço a confirmar', value: null, kind: 'none'};
  if (!(q > 0)) return {text: '—', value: null, kind: 'none'};
  if (x.unit === 'kg') {
    if (x.avgGrams) {
      const val = Math.round(price * q * x.avgGrams) / 1000;
      return {text: '≈ ' + money(val) + ' (estimativa)', value: val, kind: 'est'};
    }
    return {text: 'Definido na pesagem', value: null, kind: 'weigh'};
  }
  const val = Math.round(price * q * 100) / 100;
  return {text: money(val), value: val, kind: 'exact'};
}
function cartTotals() {
  const t = {exact: 0, est: 0, weigh: 0, none: 0};
  cart.forEach(x => {
    const r = lineTotal(x, x.qty);
    if (r.kind === 'exact') t.exact += r.value; else if (r.kind === 'est') t.est += r.value; else if (r.kind === 'weigh') t.weigh++; else t.none++;
  });
  t.total = Math.round((t.exact + t.est) * 100) / 100;
  return t;
}

/* ---------- cartões de produto ---------- */
function priceText(p) {
  const values = p.variants.filter(v => v.price != null);
  if (!values.length) return 'Preço a confirmar';
  const min = Math.min(...values.map(v => v.price));
  const mixed = new Set(values.map(v => v.unit)).size > 1;
  return (new Set(values.map(v => v.price)).size > 1 ? 'A partir de ' : '') + money(min) + (mixed ? ' (ver opção)' : values.some(v => v.unit === 'kg') ? '/kg' : '');
}
function addonHTML(p) {
  const a = p.addon;
  if (!a) return '';
  const names = (a.included || []).join(' e ');
  const control = a.options && a.options.length
    ? `<div class="addon-list">${a.options.map((o, i) => `<label class="addon-opt"><input type="checkbox" class="addon-check" value="${i}"> ${escapeHTML(o)} <span>+ ${money(a.price)}</span></label>`).join('')}</div>`
    : `<div class="stepper"><button type="button" data-addon-dec aria-label="Remover um adicional">−</button><output data-addon-count aria-live="polite">0</output><button type="button" data-addon-inc aria-label="Incluir um adicional">+</button></div><input class="addon-text" type="text" maxlength="120" placeholder="Quais adicionais deseja? (um por unidade)" aria-label="Quais adicionais deseja">`;
  return `<fieldset class="addons"><legend>Adicionais · ${money(a.price)} cada</legend>${names ? `<small>Inclusos sem custo: ${escapeHTML(names)}.</small>` : ''}${control}</fieldset>`;
}
function cardHTML(p) {
  const img = p.remotePhoto ? escapeHTML(p.remotePhoto) : 'img/' + encodeURIComponent(p.image);
  const hasKg = p.variants.some(v => v.unit === 'kg');
  const note = p.priceStatus === 'estimativa' ? ' · preço sugerido, confirmar com a padaria' : p.priceStatus === 'historico' ? ' · preço do catálogo anterior, sujeito à confirmação' : '';
  const hint = hasKg ? 'Preço por quilo · escolha a quantidade em unidades · valor final após pesagem' : (p.variants.length > 1 ? 'Escolha as opções e adicione ao pedido' : 'Escolha a quantidade e adicione ao pedido');
  const showPrice = new Set(p.variants.map(x => x.price)).size > 1;
  const select = p.variants.length > 1
    ? `<label>${p.requireChoice ? 'Escolha o ' + escapeHTML(p.choiceLabel || 'tamanho') + ' (obrigatório)' : 'Escolher sabor / tamanho / opção'}<select class="variant" aria-label="Opção de ${escapeHTML(p.name)}">${p.requireChoice ? `<option value="" selected>Selecione o ${escapeHTML(p.choiceLabel || 'tamanho')}</option>` : ''}${p.variants.map((v, i) => `<option value="${i}">${escapeHTML(v.label)}${showPrice && v.price != null ? ' — ' + money(v.price) + (v.unit === 'kg' ? '/kg' : '') : ''}</option>`).join('')}</select></label>`
    : '';
  const obs = p.name === 'Bolos de aniversário' ? '<label>Observações (opcional)<textarea class="obs" rows="2" placeholder="Recheio, cobertura, nome, preferências..."></textarea></label>' : '';
  const dbcode = ['1', '2', '5', '962', '304'].includes(String(p.variants[0]?.code || '')) ? `<div class="dbcode">Código do banco: ${escapeHTML(p.variants[0].code)}</div>` : '';
  return `<article class="card" data-id="${p.id}"><img class="photo" src="${img}" onerror="this.onerror=null;this.src='img/${encodeURIComponent(p.image)}'" alt="${p.illustrative ? 'Imagem ilustrativa de ' : 'Foto de '}${escapeHTML(p.name)}" loading="lazy"><div class="card-body">${p.illustrative ? '<span class="photo-note">' + (p.photoDescription ? escapeHTML(p.photoDescription) : 'Foto ilustrativa') + '</span>' : ''}${p.subcat ? '<span class="subcat">' + escapeHTML(p.subcat) + '</span>' : ''}<h3>${escapeHTML(p.name)}</h3>${dbcode}<div class="price" data-price>${priceText(p)}</div><div class="details">${p.description ? escapeHTML(p.description) + '<br>' : ''}${hint}${note}</div><div class="options">${select}${addonHTML(p)}${obs}<dl class="calc" aria-live="polite"><div><dt>Opção</dt><dd data-opt></dd></div><div><dt data-ulabel>Preço unitário</dt><dd data-unit></dd></div><div class="calc-addon" hidden><dt>Adicionais</dt><dd data-addon></dd></div><div><dt>Quantidade</dt><dd data-q></dd></div><div><dt>Subtotal</dt><dd data-sub></dd></div></dl><p class="errmsg" role="alert" hidden></p><div class="addrow"><input class="qty" type="number" min="1" max="${MAX_QTY}" step="1" value="1" aria-label="Quantidade em unidades"><button class="add" type="button">Adicionar ao carrinho</button></div></div></div></article>`;
}
function readCard(card) {
  const p = products.find(x => x.id === card.dataset.id);
  const sel = card.querySelector('.variant');
  const idx = sel ? (sel.value === '' ? -1 : Number(sel.value)) : 0;
  const v = idx >= 0 ? p.variants[idx] : null;
  const raw = card.querySelector('.qty').value;
  const qty = /^\d+$/.test(raw) ? Number(raw) : 0;
  let addonCount = 0, addonNames = [], addonText = '';
  if (p.addon) {
    const checks = card.querySelectorAll('.addon-check');
    if (checks.length) { checks.forEach(c => { if (c.checked) { addonCount++; addonNames.push(p.addon.options[Number(c.value)]); } }); }
    else { addonCount = Number(card.querySelector('[data-addon-count]').textContent) || 0; addonText = card.querySelector('.addon-text').value.trim(); if (addonText) addonNames = [addonText]; }
  }
  return {p, v, idx, qty, addonCount, addonNames, addonText};
}
function updateCalc(card) {
  const {p, v, qty, addonCount} = readCard(card);
  const x = v ? {price: v.price, unit: v.unit, avgGrams: v.avgGrams, addonCount, addonPrice: p.addon ? p.addon.price : 0} : null;
  card.querySelector('[data-opt]').textContent = v ? v.label : 'Selecione uma opção';
  card.querySelector('[data-ulabel]').textContent = x ? priceLabel(x.unit) : 'Preço unitário';
  const eff = x ? effectivePrice(x) : null;
  card.querySelector('[data-unit]').textContent = !x ? '—' : eff == null ? 'Preço a confirmar' : money(eff) + (x.unit === 'kg' ? '/kg' : x.unit === 'L' ? '/L' : '');
  const ad = card.querySelector('.calc-addon');
  if (ad) { ad.hidden = !(p.addon && addonCount > 0); card.querySelector('[data-addon]').textContent = addonCount + ' × ' + money(p.addon ? p.addon.price : 0) + ' = ' + money(addonCount * (p.addon ? p.addon.price : 0)); }
  card.querySelector('[data-q]').textContent = qty > 0 ? qty + (x ? qtyUnit(x.unit) : '') : '—';
  card.querySelector('[data-sub]').textContent = x ? lineTotal(x, qty).text : '—';
  if (v) card.querySelector('[data-price]').textContent = v.price == null ? 'Preço a confirmar' : money(eff) + (v.unit === 'kg' ? '/kg' : v.unit === 'L' ? '/L' : '');
  else card.querySelector('[data-price]').textContent = priceText(p);
}
function showError(card, msg) { const e = card.querySelector('.errmsg'); e.textContent = msg; e.hidden = !msg; }
function renderNav() {
  nav.innerHTML = cats.map(([name, icon]) => `<button type="button" data-category="${escapeHTML(name)}" class="${name === active ? 'active' : ''}" aria-pressed="${name === active}"><span class="emoji">${icon}</span>${escapeHTML(name)}</button>`).join('');
}
function render() {
  renderNav();
  const term = clean($('search').value);
  const arr = products.filter(p => (active === 'Todos' || p.cat === active) && clean(p.name + ' ' + (p.keywords || '') + ' ' + p.variants.map(v => v.label).join(' ')).includes(term));
  arr.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR') * ($('sort').value === 'za' ? -1 : 1));
  $('result-count').textContent = arr.length + ' produtos';
  $('empty').hidden = arr.length > 0;
  grid.innerHTML = arr.map(cardHTML).join('');
  grid.querySelectorAll('.card').forEach(updateCalc);
}

/* ---------- carrinho ---------- */
function addToCart(card, btn) {
  const {p, v, idx, qty, addonCount, addonNames, addonText} = readCard(card);
  if (!v) { showError(card, 'Selecione o ' + (p.choiceLabel || 'tamanho') + ' antes de adicionar ao carrinho.'); return; }
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) { showError(card, 'Informe uma quantidade entre 1 e ' + MAX_QTY + '.'); return; }
  if (p.addon && addonCount > 0 && !(p.addon.options && p.addon.options.length) && !addonText) { showError(card, 'Informe quais adicionais deseja.'); return; }
  showError(card, '');
  const note = card.querySelector('.obs')?.value.trim() || '';
  const key = [p.id, idx, addonCount, addonNames.join(','), note].join('|');
  const found = cart.find(x => x.key === key);
  if (found) found.qty = Math.min(MAX_QTY, found.qty + qty);
  else cart.push({key, name: p.name, option: v.label, code: v.code, price: v.price, unit: v.unit, avgGrams: v.avgGrams || null, qty, note,
    addonCount, addonNames, addonPrice: p.addon ? p.addon.price : 0, included: p.addon ? p.addon.included || [] : []});
  updateCart();
  btn.textContent = '✓ Adicionado';
  setTimeout(() => { if (btn.isConnected) btn.textContent = 'Adicionar ao carrinho'; }, 900);
}
function totalsNote(t) {
  const parts = [];
  if (t.est) parts.push('Inclui estimativa de peso.');
  if (t.weigh) parts.push('Itens vendidos por kg sem peso médio têm o valor definido na pesagem.');
  if (t.none) parts.push('Itens com preço a confirmar não entram no total.');
  return parts.join(' ');
}
function updateCart() {
  const n = cart.reduce((s, x) => s + x.qty, 0), t = cartTotals();
  $('cartbar').hidden = cart.length === 0;
  $('cartcount').textContent = n + ' unidade(s) · ' + cart.length + ' seleção(ões)';
  const extra = [t.weigh ? t.weigh + ' item(ns) por pesagem' : '', t.none ? t.none + ' a confirmar' : ''].filter(Boolean).join(' · ');
  $('cartvalue').textContent = 'Total: ' + money(t.total) + (t.est ? ' (inclui estimativa)' : '') + (extra ? ' · ' + extra : '');
}
function lineDetails(x) {
  const bits = [escapeHTML(x.option)];
  if (x.included.length) bits.push('Inclusos: ' + escapeHTML(x.included.join(' e ')));
  if (x.addonCount) bits.push('Adicionais: ' + x.addonCount + ' × ' + money(x.addonPrice) + ' = ' + money(x.addonCount * x.addonPrice) + (x.addonNames.length ? ' (' + escapeHTML(x.addonNames.join(', ')) + ')' : ''));
  if (x.note) bits.push('Obs.: ' + escapeHTML(x.note));
  return bits.join(' · ');
}
function renderCart() {
  const d = $('cartlines');
  d.innerHTML = cart.length ? cart.map((x, i) => {
    const t = lineTotal(x, x.qty), eff = effectivePrice(x);
    return `<div class="cartline" data-i="${i}"><div class="cl-top"><strong>${escapeHTML(x.name)}</strong><button type="button" class="cl-remove" data-act="remove" aria-label="Remover ${escapeHTML(x.name)}">Remover</button></div><small>${lineDetails(x)}</small>${x.price == null ? '<span class="pending">Preço a confirmar</span>' : ''}<dl class="calc"><div><dt>${priceLabel(x.unit)}</dt><dd>${eff == null ? 'Preço a confirmar' : money(eff) + unitSuffix(x.unit)}</dd></div><div><dt>Quantidade</dt><dd>${x.qty}${qtyUnit(x.unit)}</dd></div><div><dt>Subtotal</dt><dd>${t.text}</dd></div></dl><div class="cl-ctrl"><button type="button" data-act="dec" aria-label="Diminuir quantidade de ${escapeHTML(x.name)}"${x.qty <= 1 ? ' disabled' : ''}>−</button><output>${x.qty}</output><button type="button" data-act="inc" aria-label="Aumentar quantidade de ${escapeHTML(x.name)}"${x.qty >= MAX_QTY ? ' disabled' : ''}>+</button></div></div>`;
  }).join('') : 'Seu carrinho está vazio.';
  const t = cartTotals(), note = totalsNote(t);
  $('carttotal').innerHTML = cart.length ? `<span>Total do pedido</span><strong>${money(t.total)}</strong>${note ? `<small>${note}</small>` : ''}` : '';
}
$('cartlines').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const i = Number(b.closest('.cartline').dataset.i), x = cart[i];
  if (b.dataset.act === 'remove') cart.splice(i, 1);
  else if (b.dataset.act === 'inc') x.qty = Math.min(MAX_QTY, x.qty + 1);
  else if (b.dataset.act === 'dec') x.qty = Math.max(1, x.qty - 1);
  renderCart(); updateCart();
});
$('cartopen').onclick = () => { renderCart(); $('cartdlg').showModal(); };
$('closecart').onclick = () => $('cartdlg').close();
$('clearcart').onclick = () => { cart = []; renderCart(); updateCart(); };

/* ---------- eventos da listagem ---------- */
nav.addEventListener('click', e => { const b = e.target.closest('button[data-category]'); if (!b) return; active = b.dataset.category; render(); });
$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);
grid.addEventListener('change', e => {
  const card = e.target.closest('.card');
  if (!card) return;
  if (e.target.matches('.variant')) {
    const p = products.find(x => x.id === card.dataset.id);
    showError(card, '');
    if (p.alternateImage && e.target.value !== '') card.querySelector('img.photo').src = 'img/' + encodeURIComponent(Number(e.target.value) === 1 ? p.alternateImage : p.image);
  }
  if (e.target.matches('.variant, .addon-check')) updateCalc(card);
});
grid.addEventListener('input', e => { if (e.target.matches('.qty')) updateCalc(e.target.closest('.card')); });
grid.addEventListener('click', e => {
  const card = e.target.closest('.card');
  if (!card) return;
  if (e.target.matches('.add')) { addToCart(card, e.target); return; }
  const inc = e.target.closest('[data-addon-inc]'), dec = e.target.closest('[data-addon-dec]');
  if (inc || dec) {
    const out = card.querySelector('[data-addon-count]');
    out.textContent = Math.max(0, Math.min(MAX_ADDONS, Number(out.textContent) + (inc ? 1 : -1)));
    showError(card, ''); updateCalc(card);
  }
});

/* ---------- tema ---------- */
function applyTheme(t, save) {
  const dark = t === 'dark', b = $('theme');
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  b.textContent = dark ? '☀' : '☾';
  b.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo noturno');
  b.title = dark ? 'Modo claro' : 'Modo noturno';
  b.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#2a0907' : '#820f0a');
  if (save) { try { localStorage.setItem('vitoria-tema', t); } catch (e) {} }
}
$('theme').onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
let savedTheme = null;
try { savedTheme = localStorage.getItem('vitoria-tema'); } catch (e) {}
applyTheme(savedTheme === 'dark' ? 'dark' : 'light', false);

/* ---------- mensagem do WhatsApp ---------- */
function buildMessage() {
  const name = $('customer').value.trim() || 'Não informado', date = $('pickup').value || 'A combinar';
  const pending = [];
  const lines = cart.map((x, i) => {
    const t = lineTotal(x, x.qty), eff = effectivePrice(x);
    let s = `${i + 1}) ${x.name}\n   Opção: ${x.option}${x.code ? ' (cód. ' + x.code + ')' : ''}`;
    if (x.included.length) s += `\n   Inclusos: ${x.included.join(' e ')}`;
    if (x.addonCount) s += `\n   Adicionais: ${x.addonCount} × ${money(x.addonPrice)} = ${money(x.addonCount * x.addonPrice)}${x.addonNames.length ? ' (' + x.addonNames.join(', ') + ')' : ''}`;
    if (x.note) s += `\n   Observações: ${x.note}`;
    s += `\n   ${priceLabel(x.unit)}: ${eff == null ? 'a confirmar' : money(eff) + unitSuffix(x.unit)}\n   Quantidade: ${x.qty}${qtyUnit(x.unit)}\n   Subtotal: ${t.text}`;
    if (x.price == null) pending.push(`${x.name} (${x.option})`);
    return s;
  }).join('\n\n');
  const t = cartTotals();
  let msg = `Olá! Gostaria de solicitar uma encomenda na Padaria Vitória.\n\nNome: ${name}\nRetirada desejada: ${date}\n\n${lines}\n\nTotal do pedido: ${money(t.total)}${t.est ? ' (inclui estimativa)' : ''}`;
  if (t.weigh) msg += `\nItens por kg com valor definido na pesagem: ${t.weigh}`;
  if (pending.length) msg += `\nItens com preço a confirmar (fora do total): ${pending.join('; ')}`;
  return (msg + '\n\nPoderiam confirmar a disponibilidade e o valor final?').replace(/\u00a0/g, ' ');
}
$('whatsapp').onclick = () => {
  if (!cart.length) { $('wahelp').textContent = 'Adicione produtos antes de enviar.'; return; }
  window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(buildMessage()), '_blank', 'noopener');
  $('wahelp').textContent = WHATSAPP_NUMBER ? '' : 'O WhatsApp será aberto para você escolher o contato da padaria e enviar o pedido.';
};

render();
updateCart();
