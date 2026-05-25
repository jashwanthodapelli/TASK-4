/* ============================================
   SHOPLUX – PRODUCT PAGE JAVASCRIPT
============================================ */

// ── PRODUCTS DATA ──
const PRODUCTS = [
  { id:1, name:'iPhone 15 Pro Max', category:'Electronics', price:134900, rating:4.9, reviews:2048, desc:'Apple A17 Pro chip, 48MP camera system, titanium design, USB-C.', emoji:'📱', badge:'new', isNew:true },
  { id:2, name:'Sony WH-1000XM5', category:'Gadgets', price:29990, rating:4.8, reviews:1345, desc:'Industry-leading noise cancellation, 30-hr battery, foldable design.', emoji:'🎧', badge:'hot', isNew:false },
  { id:3, name:'Nike Air Max 270', category:'Shoes', price:11995, rating:4.6, reviews:876, desc:'Max Air cushioning, mesh upper for breathability, iconic heel unit.', emoji:'👟', badge:'sale', isNew:false },
  { id:4, name:'Samsung Galaxy Watch 6', category:'Accessories', price:26999, rating:4.5, reviews:654, desc:'Advanced health monitoring, super AMOLED display, 40hr battery.', emoji:'⌚', badge:'new', isNew:true },
  { id:5, name:'Levi\'s 511 Slim Jeans', category:'Fashion', price:3499, rating:4.3, reviews:1890, desc:'Classic slim fit, premium denim, versatile everyday style.', emoji:'👖', badge:null, isNew:false },
  { id:6, name:'MacBook Air M3', category:'Electronics', price:114900, rating:4.9, reviews:934, desc:'M3 chip, 18-hour battery, Liquid Retina display, fanless design.', emoji:'💻', badge:'hot', isNew:true },
  { id:7, name:'Puma Suede Classic', category:'Shoes', price:6999, rating:4.4, reviews:540, desc:'Iconic suede upper, retro style, cushioned sockliner.', emoji:'👞', badge:null, isNew:false },
  { id:8, name:'Ray-Ban Aviator Classic', category:'Accessories', price:8499, rating:4.7, reviews:2210, desc:'Gold-plated metal frame, G-15 green glass lenses, UV protection.', emoji:'🕶️', badge:null, isNew:false },
  { id:9, name:'JBL Clip 4', category:'Gadgets', price:4999, rating:4.5, reviews:1123, desc:'Portable waterproof speaker, 10hr battery, carabiner clip.', emoji:'🔊', badge:'sale', isNew:false },
  { id:10, name:'Adidas Track Jacket', category:'Fashion', price:4299, rating:4.2, reviews:789, desc:'Iconic 3-stripe design, recycled materials, classic fit.', emoji:'🧥', badge:'new', isNew:true },
  { id:11, name:'iPad Air 5th Gen', category:'Electronics', price:59900, rating:4.8, reviews:1560, desc:'M1 chip, 10.9" Liquid Retina, USB-C, 5G capable.', emoji:'📲', badge:null, isNew:false },
  { id:12, name:'Fossil Gen 6 Smartwatch', category:'Accessories', price:22995, rating:4.3, reviews:432, desc:'Wear OS, heart rate tracking, multi-day battery mode.', emoji:'🕰️', badge:null, isNew:false },
  { id:13, name:'Anker PowerBank 26800', category:'Gadgets', price:3999, rating:4.6, reviews:3400, desc:'26800mAh capacity, 3 USB ports, fast charging support.', emoji:'🔋', badge:'hot', isNew:false },
  { id:14, name:'Converse Chuck Taylor All Star', category:'Shoes', price:4995, rating:4.5, reviews:2678, desc:'Canvas upper, rubber sole, iconic high-top silhouette.', emoji:'👟', badge:null, isNew:false },
  { id:15, name:'Zara Oversized Blazer', category:'Fashion', price:5990, rating:4.1, reviews:345, desc:'Modern oversized fit, premium fabric, minimalist design.', emoji:'🥼', badge:'new', isNew:true },
];

// ── STATE ──
let cart = JSON.parse(localStorage.getItem('shoplux_cart')) || {};
let wishlist = JSON.parse(localStorage.getItem('shoplux_wishlist')) || [];
let currentFilter = { category: 'all', minPrice: 0, maxPrice: Infinity, minRating: 0, search: '', sort: 'default' };
let viewMode = 'grid';

// ── SAVE ──
function saveCart() { localStorage.setItem('shoplux_cart', JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem('shoplux_wishlist', JSON.stringify(wishlist)); }

// ── FILTER & RENDER ──
function getFiltered() {
  return PRODUCTS.filter(p => {
    const matchCat = currentFilter.category === 'all' || p.category === currentFilter.category;
    const matchPrice = p.price >= currentFilter.minPrice && p.price <= currentFilter.maxPrice;
    const matchRating = p.rating >= currentFilter.minRating;
    const matchSearch = p.name.toLowerCase().includes(currentFilter.search.toLowerCase()) ||
                        p.category.toLowerCase().includes(currentFilter.search.toLowerCase()) ||
                        p.desc.toLowerCase().includes(currentFilter.search.toLowerCase());
    return matchCat && matchPrice && matchRating && matchSearch;
  }).sort((a, b) => {
    switch (currentFilter.sort) {
      case 'price-asc': return a.price - b.price;
      case 'price-desc': return b.price - a.price;
      case 'rating-desc': return b.rating - a.rating;
      case 'newest': return b.isNew - a.isNew;
      default: return 0;
    }
  });
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const noResults = document.getElementById('noResults');
  const filtered = getFiltered();

  const count = filtered.length;
  document.getElementById('resultsCount').innerHTML =
    `<strong>${count}</strong> product${count !== 1 ? 's' : ''} found`;

  if (count === 0) {
    grid.innerHTML = '';
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');
  grid.innerHTML = filtered.map(p => createProductCard(p)).join('');

  // Bind events
  grid.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => addToCart(parseInt(btn.dataset.id)));
  });
  grid.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => toggleWishlist(parseInt(btn.dataset.id)));
  });
}

function createProductCard(p) {
  const inCart = !!cart[p.id];
  const inWish = wishlist.includes(p.id);
  const stars = renderStars(p.rating);
  const badge = p.badge ? `<span class="product-badge badge-${p.badge}">${p.badge.toUpperCase()}</span>` : '';
  const colors = { Electronics: '#3b82f6', Gadgets: '#8b5cf6', Shoes: '#f59e0b', Fashion: '#ec4899', Accessories: '#10b981' };
  const bg = colors[p.category] || '#6c63ff';

  return `
    <div class="product-card">
      ${badge}
      <button class="wishlist-btn ${inWish ? 'active' : ''}" data-id="${p.id}" title="Wishlist">
        <i class="fa${inWish ? 's' : 'r'} fa-heart"></i>
      </button>
      <div class="product-img">
        <div class="product-img-bg" style="background:linear-gradient(135deg,${bg}22,${bg}11);">
          ${p.emoji}
        </div>
      </div>
      <div class="product-info">
        <div class="product-cat">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-rating">
          <div class="stars">${stars}</div>
          <span class="rating-val">${p.rating}</span>
          <span class="rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-price-row">
          <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
          <button class="add-cart-btn ${inCart ? 'added' : ''}" data-id="${p.id}">
            <i class="fas fa-${inCart ? 'check' : 'shopping-bag'}"></i>
            ${inCart ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ── CART ──
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  if (cart[id]) {
    cart[id].qty++;
  } else {
    cart[id] = { ...product, qty: 1 };
  }
  saveCart();
  updateCartBadge();
  renderProducts();
  showToast(`${product.name} added to cart! 🛍️`);
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  renderProducts();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) { removeFromCart(id); return; }
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge() {
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartBadge').textContent = count;
  document.getElementById('wishlistBadge').textContent = wishlist.length;
}

// ── CART DRAWER ──
function renderCartDrawer() {
  const items = Object.values(cart);
  const container = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');

  if (items.length === 0) {
    container.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-bag"></i><p>Your cart is empty</p></div>`;
    footer.innerHTML = '';
    return;
  }

  container.innerHTML = items.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
    </div>
  `).join('');

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  footer.innerHTML = `
    <div class="cart-total">
      <span>Total (${items.length} items)</span>
      <strong>₹${total.toLocaleString('en-IN')}</strong>
    </div>
    <button class="checkout-btn"><i class="fas fa-bolt"></i> Checkout</button>
  `;

  document.querySelector('.checkout-btn')?.addEventListener('click', () => {
    showToast('Order placed successfully! 🎉');
    cart = {};
    saveCart();
    updateCartBadge();
    renderCartDrawer();
    renderProducts();
    closeCart();
  });
}

function openCart() {
  renderCartDrawer();
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('active');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('active');
}

document.getElementById('cartNavBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('drawerOverlay').addEventListener('click', closeCart);

// ── WISHLIST ──
function toggleWishlist(id) {
  const idx = wishlist.indexOf(id);
  const product = PRODUCTS.find(p => p.id === id);
  if (idx === -1) {
    wishlist.push(id);
    showToast(`Added to wishlist ❤️`);
  } else {
    wishlist.splice(idx, 1);
    showToast(`Removed from wishlist`);
  }
  saveWishlist();
  updateCartBadge();
  renderProducts();
}

// ── FILTER EVENTS ──
// Category
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter.category = btn.dataset.cat;
    renderProducts();
  });
});

// Price
document.getElementById('minPrice').addEventListener('input', e => {
  currentFilter.minPrice = parseFloat(e.target.value) || 0;
  renderProducts();
});
document.getElementById('maxPrice').addEventListener('input', e => {
  currentFilter.maxPrice = parseFloat(e.target.value) || Infinity;
  renderProducts();
});

document.querySelectorAll('.qp-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.qp-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('minPrice').value = btn.dataset.min;
    document.getElementById('maxPrice').value = btn.dataset.max;
    currentFilter.minPrice = parseFloat(btn.dataset.min) || 0;
    currentFilter.maxPrice = parseFloat(btn.dataset.max) || Infinity;
    renderProducts();
  });
});

// Rating
document.querySelectorAll('.rating-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter.minRating = parseFloat(btn.dataset.rating);
    renderProducts();
  });
});

// Sort
document.getElementById('sortSelect').addEventListener('change', e => {
  currentFilter.sort = e.target.value;
  renderProducts();
});

// Search (nav)
document.getElementById('navSearch').addEventListener('input', e => {
  currentFilter.search = e.target.value;
  renderProducts();
});

// Reset
function resetAllFilters() {
  currentFilter = { category: 'all', minPrice: 0, maxPrice: Infinity, minRating: 0, search: '', sort: 'default' };
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-cat="all"]').classList.add('active');
  document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('[data-rating="0"]').classList.add('active');
  document.querySelectorAll('.qp-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('minPrice').value = '';
  document.getElementById('maxPrice').value = '';
  document.getElementById('sortSelect').value = 'default';
  document.getElementById('navSearch').value = '';
  renderProducts();
}

document.getElementById('resetFilters').addEventListener('click', resetAllFilters);
document.getElementById('resetAll').addEventListener('click', resetAllFilters);

// View toggle
document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    viewMode = btn.dataset.view;
    const grid = document.getElementById('productsGrid');
    grid.classList.toggle('list-view', viewMode === 'list');
  });
});

// Filter sidebar toggle (mobile)
document.getElementById('filterToggle').addEventListener('click', () => {
  document.getElementById('filterSidebar').classList.toggle('open');
});
document.getElementById('filterClose').addEventListener('click', () => {
  document.getElementById('filterSidebar').classList.remove('open');
});

// ── TOAST ──
function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas fa-check-circle"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// ── INIT ──
updateCartBadge();
renderProducts();
