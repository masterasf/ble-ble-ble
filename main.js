document.addEventListener('DOMContentLoaded', () => {

  /* ── RENDER PRODUCTS ── */
  const featured = PRODUCTS.filter(p => p.featured);
  const newArrivals = PRODUCTS.filter(p => p.new || p.sale).slice(0, 4);

  const grid = document.getElementById('productsGrid');
  if (grid) {
    grid.innerHTML = featured.map(renderProductCard).join('');
  }

  const newGrid = document.getElementById('newArrivalsGrid');
  if (newGrid) {
    newGrid.innerHTML = newArrivals.map(renderProductCard).join('');
  }

  // Re-run scroll reveal after DOM injection
  setTimeout(initReveal, 100);

  /* ── CART ── */
  updateCartUI();

  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);

  /* ── MODAL ── */
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  /* ── SEARCH ── */
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');

  searchToggle?.addEventListener('click', () => {
    searchBar.classList.toggle('open');
    if (searchBar.classList.contains('open')) searchInput?.focus();
  });
  searchClose?.addEventListener('click', () => searchBar.classList.remove('open'));

  /* ── MOBILE NAV ── */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const navOverlay = document.getElementById('navOverlay');

  navToggle?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navOverlay.classList.toggle('visible', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  navOverlay?.addEventListener('click', () => {
    mainNav.classList.remove('open');
    navToggle.classList.remove('open');
    navOverlay.classList.remove('visible');
    document.body.style.overflow = '';
  });

  /* ── NEWSLETTER ── */
  document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    showToast(`✓ Zapisano ${input.value} na newsletter!`);
    input.value = '';
  });

  /* ── COOKIE ── */
  const cookieBanner = document.getElementById('cookieBanner');
  if (!localStorage.getItem('velour_cookies') && cookieBanner) {
    cookieBanner.style.display = '';
    document.getElementById('cookieAccept')?.addEventListener('click', () => {
      localStorage.setItem('velour_cookies', 'all');
      cookieBanner.classList.add('hidden');
    });
    document.getElementById('cookieDecline')?.addEventListener('click', () => {
      localStorage.setItem('velour_cookies', 'minimal');
      cookieBanner.classList.add('hidden');
    });
  } else if (cookieBanner) {
    cookieBanner.style.display = 'none';
  }

  /* ── STICKY HEADER ── */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header?.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  /* ── HERO SLIDER ── */
  initHeroSlider();

  /* ── SCROLL REVEAL ── */
  initReveal();

  /* ── KEYBOARD ── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeCart();
      searchBar?.classList.remove('open');
    }
  });

  /* ── HEADER SCROLLED STYLE ── */
  const style = document.createElement('style');
  style.textContent = `.header.scrolled { box-shadow: 0 4px 24px rgba(0,0,0,0.35); }`;
  document.head.appendChild(style);
});
