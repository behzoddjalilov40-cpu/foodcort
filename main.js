/* ============================================
   Фудкорт — логика сайта
   Работает с json-server (db.json) или, если
   сервер не запущен, сохраняет всё в localStorage.
   ============================================ */

'use strict';

const SERVER = 'http://localhost:3000';
const LS_ITEMS = 'foodcourt_items_v1';
const LS_ORDERS = 'foodcourt_orders_v1';
const LS_REVIEWS = 'foodcourt_reviews_v1';

// Порог, с которого в заказ добавляется подарок
const GIFT_THRESHOLD = 1000;
const GIFT = { name: 'Картофель фри в подарок', emoji: '🍟', price: 0, qty: 1 };

// Категории меню
const CATS = {
    drinks:      { label: 'Напитки',      emoji: '☕', color: '#0d5fd6', bg: '#e4efff' },
    modern:      { label: 'Современная',  emoji: '🍔', color: '#d96a00', bg: '#fff0df' },
    traditional: { label: 'Традиционная', emoji: '🥟', color: '#1e7d46', bg: '#e4f6ec' },
    dessert:     { label: 'Десерты',      emoji: '🍰', color: '#d6336c', bg: '#fde8f0' },
};

// Резервные данные, если json-server не запущен
const FALLBACK_ITEMS = [
    { "id": 1, "name": "Эспрессо", "desc": "Крепкий кофе с насыщенным вкусом", "price": 120, "emoji": "☕", "category": "drinks" },
    { "id": 2, "name": "Капучино", "desc": "Кофе с нежной молочной пенкой", "price": 190, "emoji": "☕", "category": "drinks" },
    { "id": 3, "name": "Латте", "desc": "Мягкий кофе с большим количеством молока", "price": 210, "emoji": "☕", "category": "drinks" },
    { "id": 4, "name": "Раф", "desc": "Сливочный кофе с ванильным сиропом", "price": 230, "emoji": "☕", "category": "drinks", "badge": "Хит" },
    { "id": 5, "name": "Чай чёрный", "desc": "Классический чёрный чай с лимоном", "price": 90, "emoji": "🍵", "category": "drinks" },
    { "id": 6, "name": "Чай зелёный", "desc": "Лёгкий зелёный чай с жасмином", "price": 110, "emoji": "🍵", "category": "drinks" },
    { "id": 7, "name": "Глинтвейн", "desc": "Горячий напиток с пряностями и апельсином", "price": 260, "emoji": "🍷", "category": "drinks" },
    { "id": 8, "name": "Апельсиновый сок", "desc": "Свежевыжатый апельсиновый сок", "price": 150, "emoji": "🍊", "category": "drinks" },
    { "id": 9, "name": "Лимонад «Дюшес»", "desc": "Освежающий газированный лимонад", "price": 140, "emoji": "🥤", "category": "drinks" },
    { "id": 10, "name": "Ягодный смузи", "desc": "Смузи из свежих ягод и банана", "price": 220, "emoji": "🍓", "category": "drinks", "badge": "Новинка" },
    { "id": 11, "name": "Чизбургер", "desc": "Сочная котлета, сыр чеддер и фирменный соус", "price": 350, "emoji": "🍔", "category": "modern", "badge": "Хит" },
    { "id": 12, "name": "Пицца «Маргарита»", "desc": "Томаты, моцарелла и базилик на тонком тесте", "price": 450, "emoji": "🍕", "category": "modern" },
    { "id": 13, "name": "Пицца «Пепперони»", "desc": "Острая колбаса пепперони и сыр", "price": 520, "emoji": "🍕", "category": "modern" },
    { "id": 14, "name": "Картофель фри", "desc": "Хрустящий картофель с кетчупом", "price": 150, "emoji": "🍟", "category": "modern" },
    { "id": 15, "name": "Наггетсы куриные", "desc": "Хрустящие кусочки курицы с соусом", "price": 220, "emoji": "🍗", "category": "modern" },
    { "id": 16, "name": "Роллы «Филадельфия»", "desc": "Лосось, сливочный сыр и огурец", "price": 480, "emoji": "🍣", "category": "modern" },
    { "id": 17, "name": "Вок с курицей", "desc": "Лапша с курицей и овощами в азиатском соусе", "price": 380, "emoji": "🍜", "category": "modern", "badge": "Хит" },
    { "id": 18, "name": "Салат «Цезарь»", "desc": "Курица, салат, сухарики и пармезан", "price": 340, "emoji": "🥗", "category": "modern" },
    { "id": 19, "name": "Буррито", "desc": "Лепешка с курицей, овощами и сыром", "price": 320, "emoji": "🌯", "category": "modern" },
    { "id": 20, "name": "Сырные палочки", "desc": "Золотистые палочки моцареллы во фритюре", "price": 190, "emoji": "🧀", "category": "modern", "badge": "Новинка" },
    { "id": 21, "name": "Борщ со сметаной", "desc": "Домашний борщ с говядиной и сметаной", "price": 280, "emoji": "🍲", "category": "traditional", "badge": "Хит" },
    { "id": 22, "name": "Пельмени домашние", "desc": "Пельмени ручной лепки со сметаной", "price": 260, "emoji": "🥟", "category": "traditional" },
    { "id": 23, "name": "Вареники с картошкой", "desc": "Вареники с картофелем и жареным луком", "price": 240, "emoji": "🥔", "category": "traditional" },
    { "id": 24, "name": "Блины со сгущёнкой", "desc": "Тонкие блины с варёной сгущёнкой", "price": 180, "emoji": "🥞", "category": "traditional" },
    { "id": 25, "name": "Салат «Оливье»", "desc": "Классический оливье с колбасой", "price": 220, "emoji": "🥗", "category": "traditional" },
    { "id": 26, "name": "Котлета по-киевски", "desc": "Котлета с маслом внутри, хрустящая корочка", "price": 290, "emoji": "🍗", "category": "traditional" },
    { "id": 27, "name": "Гречневая каша", "desc": "Гречка с маслом и зеленью", "price": 150, "emoji": "🍚", "category": "traditional" },
    { "id": 28, "name": "Шашлык из свинины", "desc": "Сочный шашлык с луком и лавашом", "price": 350, "emoji": "🍢", "category": "traditional" },
    { "id": 29, "name": "Окрошка", "desc": "Холодный суп на квасе с овощами", "price": 210, "emoji": "🥣", "category": "traditional" },
    { "id": 30, "name": "Винегрет", "desc": "Овощной салат со свёклой", "price": 190, "emoji": "🥗", "category": "traditional", "badge": "Новинка" },
    { "id": 31, "name": "Чизкейк «Нью-Йорк»", "desc": "Нежный сливочный чизкейк", "price": 280, "emoji": "🍰", "category": "dessert", "badge": "Хит" },
    { "id": 32, "name": "Наполеон", "desc": "Торт из слоёного теста с заварным кремом", "price": 250, "emoji": "🍰", "category": "dessert" },
    { "id": 33, "name": "Мороженое пломбир", "desc": "Классическое мороженое в вафельном стаканчике", "price": 130, "emoji": "🍦", "category": "dessert" },
    { "id": 34, "name": "Пончики с глазурью", "desc": "Воздушные пончики с розовой глазурью", "price": 90, "emoji": "🍩", "category": "dessert", "badge": "Новинка" },
    { "id": 35, "name": "Круассан", "desc": "Слоёный круассан с маслом", "price": 160, "emoji": "🥐", "category": "dessert" },
    { "id": 36, "name": "Пирожное «Картошка»", "desc": "Классическое пирожное из бисквитной крошки", "price": 120, "emoji": "🍫", "category": "dessert" },
    { "id": 37, "name": "Панна-котта", "desc": "Итальянский десерт с ягодным соусом", "price": 240, "emoji": "🍮", "category": "dessert" },
    { "id": 38, "name": "Сырники со сметаной", "desc": "Творожные сырники со сметаной", "price": 190, "emoji": "🥞", "category": "dessert" },
    { "id": 39, "name": "Тирамису", "desc": "Кофейный десерт с маскарпоне", "price": 290, "emoji": "🍰", "category": "dessert" },
    { "id": 40, "name": "Фруктовая тарелка", "desc": "Ассорти из сезонных фруктов", "price": 320, "emoji": "🍉", "category": "dessert" }
];

// Стартовые отзывы (если json-server не запущен)
const FALLBACK_REVIEWS = [
    { id: 1, name: 'Анна', stars: 5, text: 'Очень вкусный борщ, как у бабушки! И блины со сгущёнкой — объедение. 😍', date: '15.08.2026' },
    { id: 2, name: 'Дмитрий', stars: 5, text: 'Быстро принесли, вок просто огонь. Советую! 🔥', date: '16.08.2026' },
    { id: 3, name: 'Семья Петровых', stars: 4, text: 'Взяли на всех: и пиццу, и пельмени, и чизкейк. Все довольны!', date: '16.08.2026' }
];

let useServer = false;
let items = [];
let cart = [];
let orders = [];
let reviews = [];
let category = 'all';
let searchQuery = '';
let admin = false;

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const fmt = (n) => `${n.toLocaleString('ru-RU')} ₽`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// id приводим к строкам — так код работает и с json-server, и с localStorage
const normItem = (i) => ({ ...i, id: String(i.id) });
const normOrder = (o) => ({ ...o, id: String(o.id) });
const normReview = (r) => ({ ...r, id: String(r.id) });

/* ---------- Уведомления ---------- */
let toastTimer = null;
function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Работа с данными (GET / POST / DELETE) ---------- */
async function initData() {
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1500);
        const res = await fetch(`${SERVER}/items`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error('bad status');
        items = (await res.json()).map(normItem);
        useServer = true;
        try { orders = (await (await fetch(`${SERVER}/orders`)).json()).map(normOrder); } catch { orders = []; }
        try { reviews = (await (await fetch(`${SERVER}/reviews`)).json()).map(normReview); } catch { reviews = []; }
    } catch {
        useServer = false;
        items = (JSON.parse(localStorage.getItem(LS_ITEMS) || 'null') || FALLBACK_ITEMS).map(normItem);
        orders = (JSON.parse(localStorage.getItem(LS_ORDERS) || 'null') || []).map(normOrder);
        reviews = (JSON.parse(localStorage.getItem(LS_REVIEWS) || 'null') || FALLBACK_REVIEWS).map(normReview);
    }
    renderAll();
}

async function apiAdd(item) { // POST — добавить блюдо
    if (useServer) {
        const res = await fetch(`${SERVER}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        const created = await res.json();
        items.push(normItem(created));
    } else {
        item.id = String(Date.now());
        items.push(item);
        localStorage.setItem(LS_ITEMS, JSON.stringify(items));
    }
}

async function apiDelete(id) { // DELETE — удалить блюдо
    if (useServer) {
        try { await fetch(`${SERVER}/items/${id}`, { method: 'DELETE' }); } catch { /* ignore */ }
    }
    items = items.filter((i) => String(i.id) !== String(id));
    cart = cart.filter((c) => String(c.id) !== String(id));
    if (!useServer) localStorage.setItem(LS_ITEMS, JSON.stringify(items));
}

async function apiOrder(order) { // POST — сохранить заказ
    if (useServer) {
        const res = await fetch(`${SERVER}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        const created = await res.json();
        orders.unshift(normOrder(created));
    } else {
        order.id = String(Date.now());
        orders.unshift(order);
        localStorage.setItem(LS_ORDERS, JSON.stringify(orders));
    }
}

async function apiReview(rev) { // POST — сохранить отзыв
    if (useServer) {
        const res = await fetch(`${SERVER}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rev)
        });
        const created = await res.json();
        reviews.unshift(normReview(created));
    } else {
        rev.id = String(Date.now());
        reviews.unshift(rev);
        localStorage.setItem(LS_REVIEWS, JSON.stringify(reviews));
    }
}

/* ---------- Рендер меню ---------- */
function renderMenu() {
    const grid = $('#menuGrid');
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((i) =>
        (category === 'all' || i.category === category) &&
        (!q || i.name.toLowerCase().includes(q) || (i.desc || '').toLowerCase().includes(q))
    );

    if (!list.length) {
        grid.innerHTML = '<div class="empty">😕 Ничего не нашлось…<span>Попробуйте другой запрос или добавьте блюдо в режиме админа</span></div>';
        return;
    }

    grid.innerHTML = list.map(cardHTML).join('');
    $$('.card-add', grid).forEach((b) => (b.onclick = () => addToCart(b.dataset.id)));
    $$('.card-del', grid).forEach((b) => (b.onclick = () => confirmDelete(b.dataset.id)));
}

function cardHTML(item) {
    const cat = CATS[item.category] || CATS.modern;
    const badge = item.badge ? `<span class="card-badge">${esc(item.badge)}</span>` : '';
    const delBtn = `<button class="card-del" data-id="${item.id}" title="Удалить блюдо">✕</button>`;
    return `
        <article class="card" data-card-id="${item.id}">
            ${delBtn}
            ${badge}
            <div class="card-emoji" style="background:${cat.bg}">${item.emoji}</div>
            <div class="card-body">
                <span class="card-cat" style="color:${cat.color}">${cat.emoji} ${cat.label}</span>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.desc || '')}</p>
                <div class="card-foot">
                    <span class="price">${fmt(item.price)}</span>
                    <button class="card-add" data-id="${item.id}">В корзину</button>
                </div>
            </div>
        </article>`;
}

/* ---------- Вкладки и поиск ---------- */
function renderTabs() {
    const tabs = [
        { id: 'all', label: 'Всё меню', emoji: '🍽️' },
        ...Object.entries(CATS).map(([id, c]) => ({ id, label: c.label, emoji: c.emoji }))
    ];
    $('#tabs').innerHTML = tabs.map((t) =>
        `<button class="cat-tab ${category === t.id ? 'active' : ''}" data-cat="${t.id}">${t.emoji} ${t.label}</button>`
    ).join('');
    $$('.cat-tab').forEach((b) => (b.onclick = () => {
        category = b.dataset.cat;
        renderTabs();
        renderMenu();
    }));
}

/* ---------- Корзина ---------- */
function addToCart(id) {
    const item = items.find((i) => String(i.id) === String(id));
    if (!item) return;
    const line = cart.find((c) => String(c.id) === String(id));
    if (line) line.qty += 1;
    else cart.push({ id: String(item.id), name: item.name, emoji: item.emoji, price: item.price, qty: 1 });
    renderCart();
    bumpCart();
    toast(`«${item.name}» — в корзине 🛒`);
}

function changeQty(id, delta) {
    const line = cart.find((c) => String(c.id) === String(id));
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) cart = cart.filter((c) => c.id !== id);
    renderCart();
}

function cartTotal() {
    return cart.reduce((s, c) => s + c.price * c.qty, 0);
}

function giftActive() {
    return cartTotal() >= GIFT_THRESHOLD;
}

function bumpCart() {
    const btn = $('#cartBtn');
    btn.classList.remove('bump');
    void btn.offsetWidth;
    btn.classList.add('bump');
}

function renderCart() {
    const wrap = $('#cartItems');
    const count = cart.reduce((s, c) => s + c.qty, 0);
    $('#cartCount').textContent = count;

    // Подарок за заказ
    const giftBar = $('#giftBar');
    if (!cart.length) {
        giftBar.style.display = 'none';
        wrap.innerHTML = '<div class="empty cart-empty">🛒 Корзина пока пуста<span>Выберите блюда в меню</span></div>';
        $('#cartTotal').textContent = '0 ₽';
        $('#checkoutBtn').disabled = true;
        return;
    }

    giftBar.style.display = 'block';
    const total = cartTotal();
    if (giftActive()) {
        giftBar.innerHTML = '<div class="gift gift-ok">🎁 Ура! Картофель фри в подарок уже добавлен в заказ!</div>';
    } else {
        const pct = Math.min(100, Math.round(total / GIFT_THRESHOLD * 100));
        giftBar.innerHTML = `
            <div class="gift">
                <div class="gift-text">🎁 Закажите ещё на <b>${fmt(GIFT_THRESHOLD - total)}</b> — картофель фри в подарок!</div>
                <div class="gift-bar"><div class="gift-fill" style="width:${pct}%"></div></div>
            </div>`;
    }

    wrap.innerHTML = cart.map((c) => `
        <div class="cart-line">
            <span class="cart-emoji">${c.emoji}</span>
            <div class="cart-info">
                <b>${esc(c.name)}</b>
                <span>${fmt(c.price)}</span>
            </div>
            <div class="qty">
                <button data-id="${c.id}" data-d="-1" title="Убрать">−</button>
                <span>${c.qty}</span>
                <button data-id="${c.id}" data-d="1" title="Добавить">+</button>
            </div>
        </div>`).join('');

    $$('.qty button', wrap).forEach((b) => (b.onclick = () => changeQty(b.dataset.id, Number(b.dataset.d))));
    $('#cartTotal').textContent = fmt(cartTotal());
    $('#checkoutBtn').disabled = false;
}

/* ---------- Заказы ---------- */
function renderHits() {
    const strip = $('#hitsStrip');
    const hits = items.filter((i) => i.badge === 'Хит');
    if (!hits.length) { strip.style.display = 'none'; return; }
    strip.style.display = 'block';
    strip.querySelector('.hits-row').innerHTML = hits.map((h) => {
        const cat = CATS[h.category] || CATS.modern;
        return `
            <div class="hit-card" style="background:${cat.bg}">
                <span class="hit-emoji">${h.emoji}</span>
                <div class="hit-info">
                    <b>${esc(h.name)}</b>
                    <span>${fmt(h.price)}</span>
                </div>
                <button class="hit-add" data-id="${h.id}" title="В корзину">＋</button>
            </div>`;
    }).join('');
    $$('.hit-add', strip).forEach((b) => (b.onclick = () => addToCart(b.dataset.id)));
}

function renderReviews() {
    const wrap = $('#reviewsGrid');
    if (!reviews.length) {
        wrap.innerHTML = '<div class="empty">Отзывов пока нет — станьте первым! 💬</div>';
        return;
    }
    wrap.innerHTML = reviews.map((r) => {
        const stars = Math.min(5, Math.max(1, r.stars || 5));
        return `
            <div class="review-card">
                <div class="review-stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>
                <p class="review-text">«${esc(r.text)}»</p>
                <div class="review-foot"><b>👤 ${esc(r.name)}</b><span>${esc(r.date || '')}</span></div>
            </div>`;
    }).join('');
}

function renderOrders() {
    const wrap = $('#ordersList');
    if (!orders.length) {
        wrap.innerHTML = '<div class="empty">📋 Заказов пока нет<span>Оформите заказ — и он появится здесь</span></div>';
        return;
    }
    wrap.innerHTML = orders.map((o, idx) => `
        <div class="order-card">
            <div class="order-head">
                <b>🧾 Заказ #${idx + 1}</b>
                <span>${esc(o.date || '')}</span>
            </div>
            <p class="order-client">👤 ${esc(o.customer)} · 📞 ${esc(o.phone)}</p>
            <ul class="order-items">
                ${o.items.map((it) => `<li>${it.emoji} ${esc(it.name)} × ${it.qty} — <b>${fmt(it.price * it.qty)}</b></li>`).join('')}
            </ul>
            ${o.comment ? `<p class="order-comment">💬 ${esc(o.comment)}</p>` : ''}
            <div class="order-total">Итого: <b>${fmt(o.total)}</b> · ${esc(o.payment || '')}</div>
        </div>`).join('');
}

/* ---------- Удаление (DELETE) ---------- */
function confirmDelete(id) {
    const item = items.find((i) => String(i.id) === String(id));
    if (!item) return;
    if (!confirm(`Удалить «${item.name}» из меню?`)) return;
    apiDelete(id).then(() => {
        renderAll();
        toast(`«${item.name}» удалено из меню 🗑️`);
    });
}

/* ---------- Модалки ---------- */
function showModal(sel) {
    $(sel).classList.add('open');
    $('#overlay').classList.add('show');
}

function hideModal(sel) {
    $(sel).classList.remove('open');
    if (!$$('.modal.open').length) $('#overlay').classList.remove('show');
}

function closeAll() {
    $('#cart').classList.remove('open');
    $$('.modal').forEach((m) => m.classList.remove('open'));
    $('#overlay').classList.remove('show');
}

/* ---------- Оформление заказа ---------- */
function openOrderModal() {
    if (!cart.length) { toast('Корзина пуста 😕'); return; }
    let summary = cart.map((c) =>
        `<div><span>${c.emoji} ${esc(c.name)} × ${c.qty}</span><b>${fmt(c.price * c.qty)}</b></div>`
    ).join('');
    if (giftActive()) summary += `<div><span>🎁 ${GIFT.name}</span><b>${fmt(GIFT.price)}</b></div>`;
    $('#orderSummary').innerHTML = summary;
    $('#orderTotal').textContent = fmt(cartTotal());
    showModal('#orderModal');
}

async function submitOrder(e) {
    e.preventDefault();
    const order = {
        customer: $('#oName').value.trim() || 'Гость',
        phone: $('#oPhone').value.trim() || '—',
        comment: $('#oComment').value.trim(),
        payment: $('#oPayment').value,
        items: cart.map((c) => ({ name: c.name, emoji: c.emoji, price: c.price, qty: c.qty })),
        total: cartTotal(),
        date: new Date().toLocaleString('ru-RU')
    };
    if (giftActive()) order.items.push({ ...GIFT });
    await apiOrder(order);
    cart = [];
    renderAll();
    e.target.reset();
    hideModal('#orderModal');
    $('#successName').textContent = order.customer;
    showModal('#successModal');
    burstConfetti();
}

/* ---------- Конфетти ---------- */
function burstConfetti() {
    const canvas = $('#confetti');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#ff4d2e', '#ff8a1f', '#ffb03a', '#2fbf71', '#1e88e5', '#e91e63', '#ffd700'];
    const pieces = Array.from({ length: 150 }, () => ({
        x: canvas.width / 2 + (Math.random() - 0.5) * 180,
        y: canvas.height * 0.35,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 14,
        vy: -(Math.random() * 14 + 6),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3
    }));
    let raf = null;
    const step = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        pieces.forEach((p) => {
            p.vy += 0.45;
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vr;
            p.vx *= 0.99;
            if (p.y < canvas.height + 40) alive = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = Math.min(1, (canvas.height + 40 - p.y) / 300 + 0.4);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        if (alive) raf = requestAnimationFrame(step);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);
}

/* ---------- События ---------- */
function bindEvents() {
    // Корзина
    $('#cartBtn').onclick = () => { $('#cart').classList.add('open'); $('#overlay').classList.add('show'); };
    $('#closeCart').onclick = closeAll;
    $('#checkoutBtn').onclick = openOrderModal;
    $('#heroOrderBtn').onclick = () => $('#menu').scrollIntoView({ behavior: 'smooth' });

    // «Мне повезёт» — случайное блюдо
    $('#luckyBtn').onclick = () => {
        if (!items.length) { toast('Меню пока пусто 😕'); return; }
        category = 'all';
        searchQuery = '';
        $('#searchInput').value = '';
        renderTabs();
        renderMenu();
        const pick = items[Math.floor(Math.random() * items.length)];
        const card = $(`[data-card-id="${pick.id}"]`);
        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('lucky');
            setTimeout(() => card.classList.remove('lucky'), 3000);
        }
        toast(`🍀 Вам выпало: ${pick.name} — ${fmt(pick.price)}`);
    };

    // Отзывы
    $('#reviewForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = $('#rText').value.trim();
        if (!text) { toast('Напишите отзыв 😊'); return; }
        await apiReview({
            name: $('#rName').value.trim() || 'Гость',
            stars: Number($('#rStars').value),
            text,
            date: new Date().toLocaleDateString('ru-RU')
        });
        renderReviews();
        e.target.reset();
        toast('Спасибо за отзыв! 💛');
    });

    // Оверлей и клавиша Esc
    $('#overlay').onclick = closeAll;
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    // Закрытие модалок по кнопке
    $$('[data-close]').forEach((b) => (b.onclick = () => hideModal(`#${b.dataset.close}`)));

    // Оформление заказа
    $('#orderForm').addEventListener('submit', submitOrder);
    $('#successOk').onclick = () => hideModal('#successModal');

    // Поиск
    $('#searchInput').addEventListener('input', (e) => { searchQuery = e.target.value; renderMenu(); });

    // Админ-режим
    $('#adminToggle').onclick = () => {
        admin = !admin;
        document.body.classList.toggle('admin-mode', admin);
        $('#adminToggle').classList.toggle('active', admin);
        $('#adminToggle').textContent = admin ? '🔧 Админ: вкл' : '🛠 Админ';
        $('#addItemBtn').style.display = admin ? 'inline-flex' : 'none';
        renderMenu();
    };

    // Кнопка «Добавить блюдо» — открывает админ-панель
    $('#addItemBtn').onclick = () => {
        switchAdminTab('add');
        showModal('#adminModal');
    };

    // Вкладки админ-панели
    $$('.admin-tab').forEach((b) => (b.onclick = () => switchAdminTab(b.dataset.tab)));

    // Форма добавления блюда (POST)
    $('#addForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = $('#aName').value.trim();
        const price = Number($('#aPrice').value);
        if (!name || !price || price <= 0) { toast('Заполните название и цену ⚠️'); return; }
        await apiAdd({
            name,
            price,
            emoji: $('#aEmoji').value.trim() || '🍽️',
            desc: $('#aDesc').value.trim(),
            category: $('#aCategory').value
        });
        renderAll();
        e.target.reset();
        $('#aEmoji').value = '🍽️';
        toast(`«${name}» добавлено в меню ✅`);
    });
}

function switchAdminTab(tab) {
    $$('.admin-tab').forEach((x) => x.classList.toggle('active', x.dataset.tab === tab));
    $('#panelAdd').style.display = tab === 'add' ? 'block' : 'none';
    $('#panelOrders').style.display = tab === 'orders' ? 'block' : 'none';
}

/* ---------- Общий рендер ---------- */
function renderAll() {
    renderTabs();
    renderMenu();
    renderHits();
    renderCart();
    renderOrders();
    renderReviews();
    $('#dishCount').textContent = items.length;
    $('#ordersCount').textContent = orders.length;
}

/* ---------- Запуск ---------- */
bindEvents();
initData();
