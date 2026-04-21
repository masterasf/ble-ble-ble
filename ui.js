/* ── TOAST ── */
let toastTimer = null;
function showToast(msg, duration = 3000) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), duration);
}

/* ── PRODUCT CARD RENDER ── */
function renderProductCard(product) {
  const badges = product.badges.map(b =>
    `<span class="badge badge--${b}">${BADGE_LABELS[b]}</span>`
  ).join('');

  const colors = product.colors.map((c, i) =>
    `<div class="color-dot${i===0?' active':''}" style="background:${c}" title="${c}"></div>`
  ).join('');

  const wishlisted = isWishlisted(product.id);
  const priceHTML = product.original_price
    ? `<span class="price-current">${formatPrice(product.price)}</span>
       <span class="price-original">${formatPrice(product.original_price)}</span>
       <span class="price-discount">−${Math.round((1-product.price/product.original_price)*100)}%</span>`
    : `<span class="price-current">${formatPrice(product.price)}</span>`;

  return `
    <article class="product-card reveal" data-id="${product.id}">
      <div class="product-card__img" onclick="openQuickView(${product.id})">
        <img src="${product.image}" alt="${product.name}" loading="lazy"/>
        <div class="product-card__badges">${badges}</div>
        <div class="product-card__actions">
          <button class="action-btn${wishlisted?' wishlisted':''}" 
            onclick="handleWishlist(event,${product.id})" 
            aria-label="Dodaj do listy życzeń">
            <svg viewBox="0 0 24 24" fill="${wishlisted?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <button class="action-btn" onclick="openQuickView(${product.id})" aria-label="Szybki podgląd">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="product-card__body">
        <div class="product-card__cat">${product.cat_label}</div>
        <h3 class="product-card__name">${product.name}</h3>
        <div class="product-card__price">${priceHTML}</div>
        <div class="rating">
          <span class="rating__stars">${renderStars(product.rating)}</span>
          <span>(${product.reviews})</span>
        </div>
        <div class="product-card__colors">${colors}</div>
        <button class="product-card__add" onclick="addToCart(${product.id}, '${product.sizes[0]}')">
          Dodaj do koszyka
        </button>
      </div>
    </article>
  `;
}

function handleWishlist(e, id) {
  e.stopPropagation();
  const wishlisted = toggleWishlist(id);
  const btn = e.currentTarget;
  btn.classList.toggle('wishlisted', wishlisted);
  btn.querySelector('svg').setAttribute('fill', wishlisted ? 'currentColor' : 'none');
}

/* ── QUICK VIEW MODAL ── */
function openQuickView(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  const priceHTML = product.original_price
    ? `${formatPrice(product.price)} <small style="text-decoration:line-through;color:var(--text-muted);font-size:16px">${formatPrice(product.original_price)}</small>`
    : formatPrice(product.price);

  const sizes = product.sizes.map((s, i) =>
    `<button class="size-btn${i===0?' active':''}" data-size="${s}" onclick="selectSize(this)">${s}</button>`
  ).join('');

  document.getElementById('modalContent').innerHTML = `
    <img class="modal__img" src="${product.image}" alt="${product.name}" loading="lazy"/>
    <div class="modal__info">
      <p class="product-cat">${product.cat_label}</p>
      <h2>${product.name}</h2>
      <p class="modal__price">${priceHTML}</p>
      <p class="modal__stars">${renderStars(product.rating)} <small style="color:var(--text-muted)">(${product.reviews} opinii)</small></p>
      <p class="modal__desc">${product.description}</p>
      <div class="size-selector">
        <label>Rozmiar</label>
        <div class="sizes">${sizes}</div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn--primary" style="flex:1" onclick="addToCartFromModal(${product.id})">
          Dodaj do koszyka
        </button>
        <button class="action-btn" style="width:48px;height:48px;border-radius:var(--radius-sm);border:1px solid var(--border)" 
          onclick="handleWishlist(event,${product.id})" aria-label="Wishlist">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border)">
        <p style="font-size:12px;color:var(--text-muted)">✓ Darmowy zwrot do 30 dni &nbsp;|&nbsp; ✓ Wysyłka w 24h</p>
      </div>
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function addToCartFromModal(id) {
  const activeSize = document.querySelector('.size-btn.active');
  const size = activeSize ? activeSize.dataset.size : 'S';
  addToCart(id, size);
  closeModal();
}

function selectSize(btn) {
  btn.closest('.sizes').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ── SCROLL REVEAL ── */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ── HERO SLIDER ── */
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  if (!slides.length) return;

  let current = 0;
  let interval;

  function goTo(i) {
    slides[current].classList.remove('hero__slide--active');
    dots[current]?.classList.remove('hero__dot--active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('hero__slide--active');
    dots[current]?.classList.add('hero__dot--active');
  }

  function startAuto() {
    interval = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAuto() { clearInterval(interval); }

  document.getElementById('heroPrev')?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  document.getElementById('heroNext')?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      stopAuto();
      goTo(parseInt(dot.dataset.index));
      startAuto();
    });
  });

  startAuto();
}
