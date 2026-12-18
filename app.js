// ===== ROYAL COUTURE - APP.JS - MODIFIED =====
// SET TO true LATER TO SHOW PRICES
const SHOW_PRICES = false;
let CURRENT_CURRENCY = 'KES';
const RATES = { KES: 1, USD: 0.0077, EUR: 0.0071, GBP: 0.0061 };
const SYMBOLS = { KES: 'KSh ', USD: '$ ', EUR: '€ ', GBP: '£ ' };

// ===== CURRENCY =====
function changeCurrency() {
  const sel = document.getElementById('currencySelect');
  if (!sel) return;
  CURRENT_CURRENCY = sel.value;
  const cc = document.getElementById('cartCurrency');
  if (cc) cc.innerText = CURRENT_CURRENCY;
  renderProducts();
  updateCart();
}
function formatPrice(kes) {
  if (!SHOW_PRICES) return '';
  return SYMBOLS[CURRENT_CURRENCY] + Math.round((kes || 0) * RATES[CURRENT_CURRENCY]).toLocaleString();
}

// ===== NO REPLICA GUARD - ADDED =====
// If same image is used twice, second one shows placeholder, not replica.
// If image file is missing, onerror shows logo, not broken box.
let _usedImages = new Set();
function resetImageGuard() { _usedImages = new Set(); }
function getUniqueImage(p) {
  const src = p.image || p.src || '';
  if (!src || _usedImages.has(src)) {
    return "assets/images/logo.jpg";
  }
  _usedImages.add(src);
  return src;
}

// ===== CART - SAVED ACROSS PAGES =====
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem('royal_cart') || '[]');
} catch (e) { cart = []; }

function saveCart() {
  try { localStorage.setItem('royal_cart', JSON.stringify(cart)); } catch (e) {}
}
function clearCart() {
  cart = []; saveCart(); updateCart(); updateSimilarButton(); renderProducts(); renderGallery();
}

// ===== NAV / DRAWER =====
function toggleMenu() {
  const m = document.getElementById('mobileMenu');
  if (m) m.classList.toggle('open');
}
function toggleCart() {
  const d = document.getElementById('cartDrawer');
  if (d) d.classList.toggle('open');
}
function closeCart() {
  const d = document.getElementById('cartDrawer');
  if (d) d.classList.remove('open');
}
function filterCat(cat) {
  window.location.href = 'shop.html?cat=' + encodeURIComponent(cat);
}

// ===== ADD / REMOVE =====
function placeOrder(name) {
  const p = PRODUCTS.find(x => x.name === name) || { name: name, priceKES: 0 };
  if (!cart.find(c => c.name === name)) {
    cart.push(p);
    saveCart();
  }
  updateCart();
  updateSimilarButton();
  renderProducts();
  renderGallery();
  // Classy: do NOT auto-open drawer. Bottom bar count updates.
  // If you want drawer to open, uncomment next line:
  // toggleCart();
}
function removeFromCart(i) {
  cart.splice(i, 1);
  saveCart();
  updateCart();
  updateSimilarButton();
  renderProducts();
  renderGallery();
}

// ===== SIMILAR DESIGN BUTTON - ONLY ACTIVE AFTER SELECTION =====
function updateSimilarButton() {
  const btn = document.getElementById('similarBtn');
  if (!btn) return;
  if (cart.length === 0) {
    btn.classList.add('btn-disabled');
    btn.textContent = 'Select an item first to request similar design';
  } else {
    btn.classList.remove('btn-disabled');
    btn.textContent = 'Request Similar Design for Selected Items →';
  }
}

// ===== UPDATE CART UI - DRAWER + BOTTOM BAR =====
function updateCart() {
  // Bottom bar badge - all elements with id cartCount (only one per page)
  const countEls = document.querySelectorAll('#cartCount');
  countEls.forEach(el => el.innerText = cart.length);

  // Drawer text
  const countText = document.getElementById('cartCountText');
  if (countText) countText.innerText = cart.length + ' item' + (cart.length === 1 ? '' : 's');

  // Bottom bar text
  const countText2 = document.getElementById('cartCountText2');
  if (countText2) countText2.innerText = cart.length + ' item' + (cart.length === 1 ? '' : 's') + ' • Tap to view';

  // Total - hidden until SHOW_PRICES = true
  const totalRow = document.getElementById('cartTotalRow');
  if (totalRow) {
    if (SHOW_PRICES) {
      totalRow.style.display = 'block';
      const totalEl = document.getElementById('cartTotal');
      if (totalEl) totalEl.innerText = formatPrice(cart.reduce((s, c) => s + (c.priceKES || 0), 0));
    } else {
      totalRow.style.display = 'none';
    }
  }

  const items = document.getElementById('cartItems');
  if (!items) return;
  if (!cart.length) {
    items.innerHTML = '<p style="padding:15px 0;color:#777">Your selection is empty. Tap Add to Selection on any garment.</p>';
    return;
  }
  items.innerHTML = cart.map((c, i) =>
    `<div class="cart-item"><span>${i + 1}. ${escapeHtml(c.name)} ${SHOW_PRICES ? '<br><small>' + formatPrice(c.priceKES || 0) + '</small>' : ''}</span><button onclick="removeFromCart(${i})" aria-label="Remove">×</button></div>`
  ).join('') + `<div style="text-align:center;margin-top:14px"><button onclick="clearCart()" style="background:none;border:none;color:#999;font-size:12px;cursor:pointer;text-decoration:underline">Clear Selection</button></div>`;
}
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ===== CHECKOUT - SEND ENQUIRY TO WHATSAPP =====
function checkout() {
  if (!cart.length) { alert('Your selection is empty'); return; }
  const list = cart.map((c, i) => `${i + 1}. ${c.name}${SHOW_PRICES ? ' - ' + formatPrice(c.priceKES || 0) : ''}`).join('\n');
  const totalPart = SHOW_PRICES ? `\n\nTotal: ${formatPrice(cart.reduce((s, c) => s + (c.priceKES || 0), 0))}` : '';
  const msg = `Hello Royal Couture! Enquiry:\n\n${list}${totalPart}\n\nCurrency: ${CURRENT_CURRENCY}\nName:\nLocation:\nSize / Measurements:\nFabric Choice:`;
  window.open('https://wa.me/254714957057?text=' + encodeURIComponent(msg), '_blank');
}
function requestSimilar() {
  if (!cart.length) { alert('Please select an item from Gallery first'); return; }
  const list = cart.map((c, i) => `${i + 1}. ${c.name}`).join('\n');
  const msg = `Hello Royal Couture! I saw your Already Done Work and I want a SIMILAR design for:\n\n${list}\n\nName:\nLocation:\nSize:`;
  window.open('https://wa.me/254714957057?text=' + encodeURIComponent(msg), '_blank');
}

// ===== RENDER PRODUCTS - FIXED CAT FILTER + GUARD ADDED =====
function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  resetImageGuard();
  const q = (document.getElementById('searchInput')?.value || '').toLowerCase();

  // URL ?cat= takes priority on first load, then dropdown
  const urlCat = new URLSearchParams(window.location.search).get('cat');
  const filterEl = document.getElementById('catFilter');
  let cat = 'all';
  if (filterEl) {
    // If page just loaded with ?cat=, set dropdown to it once
    if (urlCat && !filterEl.dataset.init) {
      filterEl.value = urlCat;
      filterEl.dataset.init = '1';
    }
    cat = filterEl.value || 'all';
  } else if (urlCat) {
    cat = urlCat;
  }

  const list = PRODUCTS.filter(p => (cat === 'all' || p.category === cat) && p.name.toLowerCase().includes(q));
  if (!list.length) {
    grid.innerHTML = '<p>No items found. WhatsApp us: +254 714 957 057</p>';
    return;
  }
  grid.innerHTML = list.map(p => {
    const isSel = !!cart.find(c => c.name === p.name);
    const safeName = p.name.replace(/'/g, "\\'");
    const imgSrc = getUniqueImage(p);
    return `<article class="product-card">
      <div class="product-image-wrapper"><img class="product-image" src="${imgSrc}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='assets/images/logo.jpg'"><span class="product-badge">${escapeHtml(p.badge)}</span></div>
      <div class="product-info"><h3>${escapeHtml(p.name)}</h3><p style="color:#777;font-size:13px">${p.category.toUpperCase()} • ROYAL COUTURE</p><p style="font-size:14px;color:#555">${escapeHtml(p.desc)}</p>${SHOW_PRICES ? `<p class="product-price">${formatPrice(p.priceKES)}</p>` : ''}<button class="add-btn ${isSel ? 'selected' : ''}" onclick="placeOrder('${safeName}')">${isSel ? 'Selected Tap to View' : 'Add to Selection'}</button></div>
    </article>`;
  }).join('');
}

// ===== RENDER GALLERY - NOW SHOWS SELECTED STATE TOO + GUARD ADDED =====
function renderGallery() {
  const g = document.getElementById('galleryGrid');
  if (!g) return;
  resetImageGuard();
  g.innerHTML = GALLERY.map(item => {
    const isSel = !!cart.find(c => c.name === item.title);
    const safeTitle = item.title.replace(/'/g, "\\'");
    const imgSrc = getUniqueImage({ image: item.image });
    return `<article class="product-card">
      <div class="product-image-wrapper"><img class="product-image" src="${imgSrc}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.onerror=null;this.src='assets/images/logo.jpg'"></div>
      <div class="product-info"><h3>${escapeHtml(item.title)}</h3><p style="font-size:14px;color:#555">Already Done Work • Royal Couture</p><button class="add-btn ${isSel ? 'selected' : ''}" onclick="placeOrder('${safeTitle}')">${isSel ? 'Selected Tap to View' : 'Add to Selection'}</button></div>
    </article>`;
  }).join('');
}

// ===== CUSTOM DESIGN FORM =====
function sendCustomDesign(e) {
  e.preventDefault();
  const n = document.getElementById('cName').value;
  const ph = document.getElementById('cPhone').value;
  const cat = document.getElementById('cCategory').value;
  const col = document.getElementById('cColour').value;
  const d = document.getElementById('cDate').value;
  const desc = document.getElementById('cDesc').value;
  const msg = `Hello Royal Couture! Customised Design Enquiry:\n\nName: ${n}\nPhone: ${ph}\nCategory: ${cat}\nColour / Fabric: ${col}\nDate Needed: ${d}\n\nDescription of what I like:\n${desc}\n\n(I will send reference photos next)`;
  window.open('https://wa.me/254714957057?text=' + encodeURIComponent(msg), '_blank');
}

// ===== BOOKING FORM =====
function sendBooking(e) {
  e.preventDefault();
  const n = document.getElementById('bName').value;
  const ph = document.getElementById('bPhone').value;
  const t = document.getElementById('bType').value;
  const d = document.getElementById('bDate').value;
  const m = document.getElementById('bMsg').value;
  const msg = `Hello Royal Couture! Booking:\nName: ${n}\nPhone: ${ph}\nOccasion/Type: ${t}\nDate Needed: ${d}\nDetails: ${m}`;
  window.open('https://wa.me/254714957057?text=' + encodeURIComponent(msg), '_blank');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderGallery();
  updateCart();
  updateSimilarButton();
  // Keep currency select in sync if present
  const sel = document.getElementById('currencySelect');
  if (sel) sel.value = CURRENT_CURRENCY;
});