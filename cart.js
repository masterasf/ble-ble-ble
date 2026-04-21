/* ── CART STATE ── */
let cart = JSON.parse(localStorage.getItem('velour_cart') || '[]');

function saveCart() {
  localStorage.setItem('velour_cart', JSON.stringify(cart));
}

function getCartTotal() {
  return cart.reduce((s, item) => s + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((s, item) => s + item.qty, 0);
}

function addToCart(productId, size, qty = 1) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const key = `${productId}-${size}`;
  const existing = cart.find(i => i.key === key);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      qty,
    });
  }

  saveCart();
  updateCartUI();
  showToast(`"${product.name}" dodano do koszyka`);
  openCart();
}

function removeFromCart(key) {
  cart = cart.filter(i => i.key !== key);
  saveCart();
  updateCartUI();
}

function updateCartQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const count = getCartCount();
  const total = getCartTotal();

  // Count badge
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
    badge.classList.add('pulse');
    setTimeout(() => badge.classList.remove('pulse'), 400);
  }

  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const footerEl = document.getElementById('cartFooter');
  const countEl = document.getElementById('cartItemCount');

  if (!itemsEl) return;

  if (countEl) countEl.textContent = count;

  if (cart.length === 0) {
    if (emptyEl) emptyEl.style.display = 'flex';
    if (footerEl) footerEl.style.display = 'none';
    // Remove all cart items except empty state
    Array.from(itemsEl.querySelectorAll('.cart-item')).forEach(el => el.remove());
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (footerEl) footerEl.style.display = 'flex';

  // Rebuild cart items
  Array.from(itemsEl.querySelectorAll('.cart-item')).forEach(el => el.remove());

  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img class="cart-item__img" src="${item.image}" alt="${item.name}" loading="lazy"/>
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__variant">Rozmiar: ${item.size}</div>
        <div class="cart-item__row">
          <span class="cart-item__price">${formatPrice(item.price * item.qty)}</span>
          <div class="cart-item__qty">
            <button onclick="updateCartQty('${item.key}', -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="updateCartQty('${item.key}', 1)">+</button>
          </div>
          <button class="cart-item__remove" onclick="removeFromCart('${item.key}')">Usuń</button>
        </div>
      </div>
    `;
    itemsEl.appendChild(el);
  });

  const freeShipping = total >= 299;
  if (document.getElementById('cartSubtotal')) {
    document.getElementById('cartSubtotal').textContent = formatPrice(total);
    document.getElementById('cartShipping').textContent = freeShipping ? 'Darmowa' : '19 zł';
    document.getElementById('cartTotal').textContent = formatPrice(total + (freeShipping ? 0 : 19));
  }
}

function openCart() {
  const drawer = document.getElementById('cartDrawer');
  if (drawer) drawer.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  const drawer = document.getElementById('cartDrawer');
  if (drawer) drawer.classList.remove('open');
  document.body.style.overflow = '';
}

// Wishlist
let wishlist = JSON.parse(localStorage.getItem('velour_wishlist') || '[]');

function toggleWishlist(id) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) {
    wishlist.push(id);
    showToast("Dodano do listy życzeń ♡");
  } else {
    wishlist.splice(idx, 1);
    showToast("Usunięto z listy życzeń");
  }
  localStorage.setItem('velour_wishlist', JSON.stringify(wishlist));
  return wishlist.includes(id);
}

function isWishlisted(id) {
  return wishlist.includes(id);
}
