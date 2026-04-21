const PER_PAGE = 6;
let currentPage = 1;
let selectedSizes = [];
let filteredProducts = [...PRODUCTS];

function applyFilters() {
  const cat = document.querySelector('input[name="cat"]:checked')?.value || 'all';
  const maxPrice = parseInt(document.getElementById('priceRange')?.value || 1200);
  const collectionChecks = [...document.querySelectorAll('.filter-group input[type="checkbox"]:checked')].map(c => c.value);
  const sort = document.getElementById('sortSelect')?.value || 'default';

  let result = [...PRODUCTS];

  // Category filter
  if (cat !== 'all') {
    result = result.filter(p => p.category === cat);
  }

  // Price filter
  result = result.filter(p => p.price <= maxPrice);

  // Collection filter
  if (collectionChecks.length) {
    result = result.filter(p => collectionChecks.some(c => p[c]));
  }

  // Size filter
  if (selectedSizes.length) {
    result = result.filter(p => p.sizes.some(s => selectedSizes.includes(s)));
  }

  // Sort
  switch (sort) {
    case 'price-asc':  result.sort((a,b) => a.price - b.price); break;
    case 'price-desc': result.sort((a,b) => b.price - a.price); break;
    case 'name':       result.sort((a,b) => a.name.localeCompare(b.name)); break;
    case 'rating':     result.sort((a,b) => b.rating - a.rating); break;
  }

  filteredProducts = result;
  currentPage = 1;
  renderShopGrid();
}

function renderShopGrid() {
  const grid = document.getElementById('shopGrid');
  const countEl = document.getElementById('productCount');
  if (!grid) return;

  const total = filteredProducts.length;
  const start = (currentPage - 1) * PER_PAGE;
  const page = filteredProducts.slice(start, start + PER_PAGE);

  countEl.textContent = `Pokazuje ${page.length} z ${total} produktów`;

  if (page.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:64px 0;color:var(--text-muted)">
      <p style="font-size:18px;font-family:var(--font-display)">Brak produktów spełniających kryteria</p>
      <p style="margin-top:8px;font-size:14px">Spróbuj zmienić filtry</p>
    </div>`;
  } else {
    grid.innerHTML = page.map(renderProductCard).join('');
  }

  renderPagination(total);
  setTimeout(initReveal, 50);
}

function renderPagination(total) {
  const pages = Math.ceil(total / PER_PAGE);
  const el = document.getElementById('pagination');
  if (!el || pages <= 1) { el && (el.innerHTML = ''); return; }

  let html = '';
  if (currentPage > 1) html += `<button class="page-btn" onclick="goPage(${currentPage-1})">‹</button>`;

  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn${i===currentPage?' active':''}" onclick="goPage(${i})">${i}</button>`;
  }
  if (currentPage < pages) html += `<button class="page-btn" onclick="goPage(${currentPage+1})">›</button>`;

  el.innerHTML = html;
}

function goPage(p) {
  currentPage = p;
  renderShopGrid();
  window.scrollTo({ top: 200, behavior: 'smooth' });
}

function updatePriceLabel(input) {
  document.getElementById('priceMax').textContent = input.value;
  applyFilters();
}

function toggleSizeFilter(btn, size) {
  const idx = selectedSizes.indexOf(size);
  if (idx === -1) {
    selectedSizes.push(size);
    btn.classList.add('active');
  } else {
    selectedSizes.splice(idx, 1);
    btn.classList.remove('active');
  }
  applyFilters();
}

function clearFilters() {
  document.querySelector('input[name="cat"][value="all"]').checked = true;
  document.getElementById('priceRange').value = 1200;
  document.getElementById('priceMax').textContent = '1200';
  document.querySelectorAll('.filter-group input[type="checkbox"]').forEach(c => c.checked = false);
  selectedSizes = [];
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('sortSelect').value = 'default';
  applyFilters();
}

// Handle URL params
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();

  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');

  if (cat) {
    const radio = document.querySelector(`input[name="cat"][value="${cat}"]`);
    if (radio) radio.checked = true;

    const titles = {
      new: 'Nowości', sale: 'Wyprzedaż', premium: 'Linia Premium',
      sukienki: 'Sukienki', bluzki: 'Bluzki', spodnie: 'Spodnie',
      plaszcze: 'Płaszcze', marynarki: 'Marynarki', akcesoria: 'Akcesoria',
    };
    const title = titles[cat] || 'Wszystkie produkty';
    document.getElementById('shopTitle').textContent = title;
    document.getElementById('breadcrumbCat').textContent = title;
  }

  applyFilters();

  // Nav & Cart listeners
  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });
  document.getElementById('searchToggle')?.addEventListener('click', () => {
    const sb = document.getElementById('searchBar');
    sb.classList.toggle('open');
    if (sb.classList.contains('open')) document.getElementById('searchInput')?.focus();
  });
  document.getElementById('searchClose')?.addEventListener('click', () => {
    document.getElementById('searchBar').classList.remove('open');
  });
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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeCart(); }
  });

  // Sticky header style
  const style = document.createElement('style');
  style.textContent = `.header.scrolled { box-shadow: 0 4px 24px rgba(0,0,0,0.35); }`;
  document.head.appendChild(style);
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => header?.classList.toggle('scrolled', window.scrollY > 10), { passive: true });
});
