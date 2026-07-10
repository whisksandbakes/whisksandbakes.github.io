// Whisk Bakes client interactions: product sheet, box drawer, review sheet,
// and the WhatsApp handoff. No frameworks, no network calls.

const DATA = JSON.parse(document.getElementById('wb-data').textContent);
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const inr = (n) => '₹' + n.toLocaleString('en-IN');

/* ---------- Box state (persisted so a refresh doesn't lose the order) ---------- */
let box = [];
try {
  box = JSON.parse(localStorage.getItem('wb-box') || '[]');
} catch {
  box = [];
}
const saveBox = () => localStorage.setItem('wb-box', JSON.stringify(box));

const pill = $('#box-pill');
function refreshPill() {
  const count = box.reduce((s, it) => s + it.qty, 0);
  $('#box-count').textContent = count;
  pill.classList.toggle('show', count > 0);
}

/* ---------- Sheet open/close plumbing ---------- */
function openSheet(id) {
  $(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSheets() {
  $$('.sheet').forEach((s) => s.classList.remove('open'));
  document.body.style.overflow = '';
}
$$('[data-close]').forEach((el) => el.addEventListener('click', closeSheets));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheets();
});

/* ---------- Product sheet ---------- */
let sel = null; // { product, flavor, optionIdx, custom, customKg, egg, qty }

const CUSTOM_CHIP = 'More than 1 kg';
const validKg = (v) => Number.isFinite(v) && v >= 1.5 && v <= 10 && Math.round(v * 2) === v * 2;

function chipRow(container, labels, current, onPick) {
  container.innerHTML = '';
  labels.forEach((label) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(label === current));
    b.addEventListener('click', () => {
      $$('.chip', container).forEach((c) => c.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      onPick(label);
    });
    container.appendChild(b);
  });
}

function unitPrice() {
  if (sel.custom) return validKg(sel.customKg) ? sel.product.perKgPrice * sel.customKg : null;
  return sel.product.options[sel.optionIdx].price;
}

function refreshPrice() {
  const unit = unitPrice();
  $('#ps-price').textContent = unit === null ? '—' : inr(unit * sel.qty);
  $('#ps-qty').textContent = sel.qty;
  $('#ps-add').disabled = unit === null;
  const hint = $('#ps-custom-hint');
  hint.classList.toggle('bad', sel.custom && sel.customKg !== null && !validKg(sel.customKg));
}

function openProduct(id) {
  const product = DATA.products.find((p) => p.id === id);
  if (!product) return;
  sel = {
    product,
    flavor: product.hasFlavors ? DATA.flavors[0] : null,
    optionIdx: 0,
    custom: false,
    customKg: null,
    egg: 'With egg',
    qty: 1,
  };

  $('#ps-img').src = product.imageUrl;
  $('#ps-img').alt = product.name;
  $('#ps-name').textContent = product.name;
  $('#ps-desc').textContent = product.description;

  const flavorBlock = $('#ps-flavor-block');
  if (product.hasFlavors) {
    flavorBlock.style.display = '';
    chipRow($('#ps-flavors'), DATA.flavors, sel.flavor, (f) => (sel.flavor = f));
  } else {
    flavorBlock.style.display = 'none';
  }

  const sizeLabels = product.options.map((o) => `${o.label} · ${inr(o.price)}`);
  if (product.perKgPrice) sizeLabels.push(CUSTOM_CHIP);
  chipRow($('#ps-options'), sizeLabels, sizeLabels[0], (label) => {
    sel.custom = label === CUSTOM_CHIP;
    if (!sel.custom) sel.optionIdx = product.options.findIndex((o) => label.startsWith(o.label + ' '));
    $('#ps-custom-block').style.display = sel.custom ? '' : 'none';
    if (sel.custom) $('#ps-custom-kg').focus();
    refreshPrice();
  });
  $('#ps-custom-block').style.display = 'none';
  $('#ps-custom-kg').value = '';
  $('#ps-note').value = '';

  $$('#ps-egg .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.egg === sel.egg)));
  refreshPrice();
  openSheet('#product-sheet');
}

$$('[data-product]').forEach((card) =>
  card.addEventListener('click', () => openProduct(card.dataset.product))
);
$$('#ps-egg .chip').forEach((c) =>
  c.addEventListener('click', () => {
    $$('#ps-egg .chip').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    c.setAttribute('aria-pressed', 'true');
    sel.egg = c.dataset.egg;
  })
);
$('#ps-minus').addEventListener('click', () => {
  sel.qty = Math.max(1, sel.qty - 1);
  refreshPrice();
});
$('#ps-plus').addEventListener('click', () => {
  sel.qty = Math.min(20, sel.qty + 1);
  refreshPrice();
});
$('#ps-custom-kg').addEventListener('input', (e) => {
  sel.customKg = e.target.value === '' ? null : Number(e.target.value);
  refreshPrice();
});
$('#ps-add').addEventListener('click', () => {
  const unit = unitPrice();
  if (unit === null) return;
  box.push({
    name: sel.product.name,
    flavor: sel.flavor,
    size: sel.custom ? `${sel.customKg} kg` : sel.product.options[sel.optionIdx].label,
    egg: sel.egg,
    qty: sel.qty,
    price: unit * sel.qty,
    note: $('#ps-note').value.trim() || null,
  });
  saveBox();
  refreshPill();
  closeSheets();
});

/* ---------- Box drawer ---------- */
function renderBox() {
  const wrap = $('#box-items');
  wrap.innerHTML = '';
  if (box.length === 0) {
    wrap.innerHTML = '<p class="box-empty">Your box is empty. Go pick something delicious 🍰</p>';
  }
  box.forEach((it, i) => {
    const div = document.createElement('div');
    div.className = 'box-item';
    const meta = [it.flavor, it.size, it.egg, it.qty > 1 ? `× ${it.qty}` : null, it.note ? `“${it.note}”` : null]
      .filter(Boolean)
      .join(' · ');
    div.innerHTML = `<div><strong>${it.name}</strong><div class="meta"></div></div>
      <span class="price">${inr(it.price)}</span>
      <button class="rm" aria-label="Remove">✕</button>`;
    $('.meta', div).textContent = meta;
    $('.rm', div).addEventListener('click', () => {
      box.splice(i, 1);
      saveBox();
      refreshPill();
      renderBox();
    });
    wrap.appendChild(div);
  });
  const total = box.reduce((s, it) => s + it.price, 0);
  $('#box-total').textContent = inr(total);
  $('#box-total-row').style.display = box.length ? '' : 'none';
  $('#box-details').style.display = box.length ? '' : 'none';
  $('#send-order').style.display = box.length ? '' : 'none';
}

pill.addEventListener('click', () => {
  renderBox();
  openSheet('#box-sheet');
});

let mode = 'Pickup';
$$('#od-mode .chip').forEach((c) =>
  c.addEventListener('click', () => {
    $$('#od-mode .chip').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    c.setAttribute('aria-pressed', 'true');
    mode = c.dataset.mode;
  })
);

const dateInput = $('#od-date');
dateInput.min = new Date().toISOString().slice(0, 10);

function niceDate(iso) {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

$('#send-order').addEventListener('click', () => {
  const name = $('#od-name').value.trim();
  if (!name) return $('#od-name').focus();
  if (!dateInput.value) return dateInput.focus();

  const lines = box.map((it) => {
    const meta = [it.flavor, it.size, it.egg].filter(Boolean).join(', ');
    const line = `• ${it.name} (${meta}) × ${it.qty} — ${inr(it.price)}`;
    return it.note ? `${line}\n   Note: ${it.note}` : line;
  });
  const total = box.reduce((s, it) => s + it.price, 0);
  const msg = [
    `Hi ${DATA.siteName}! I'd like to place an order 🧁`,
    '',
    ...lines,
    '',
    `Total: ${inr(total)}`,
    '',
    `Name: ${name}`,
    `Needed by: ${niceDate(dateInput.value)}`,
    `Pickup or delivery: ${mode}`,
  ];
  const cakeMsg = $('#od-msg').value.trim();
  if (cakeMsg) msg.push(`Message on cake: ${cakeMsg}`);

  window.open(`https://wa.me/${DATA.whatsapp}?text=${encodeURIComponent(msg.join('\n'))}`, '_blank');
});

/* ---------- Review sheet ---------- */
let rating = 5;
function paintStars() {
  $$('#rv-stars button').forEach((b) => b.classList.toggle('on', Number(b.dataset.star) <= rating));
}
$$('#rv-stars button').forEach((b) =>
  b.addEventListener('click', () => {
    rating = Number(b.dataset.star);
    paintStars();
  })
);
paintStars();

$('#open-review').addEventListener('click', () => openSheet('#review-sheet'));

$('#send-review').addEventListener('click', () => {
  const text = $('#rv-text').value.trim();
  if (!text) return $('#rv-text').focus();
  const name = $('#rv-name').value.trim() || 'A happy customer';
  const msg = [
    `Hi ${DATA.siteName}! Here's my review ⭐ ${rating}/5`,
    '',
    text,
    '',
    `— ${name}`,
  ].join('\n');
  window.open(`https://wa.me/${DATA.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
});

refreshPill();
