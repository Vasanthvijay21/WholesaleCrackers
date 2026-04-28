// ============================================================
// script.js — Sivakasi Crackers Wholesale
// Cart, Filters, Payment Validation, Order Flow
// ============================================================

/* ─── Constants ──────────────────────────────────────────── */
const MIN_ORDER      = 10000;  // Minimum order value in ₹
const TOKEN_THRESHOLD= 15000;  // Above this → ₹10,000 advance allowed
const TOKEN_ADVANCE  = 10000;  // Token advance amount
const PHONE          = "7904216920";
const UPI_ID         = "9787549797@upi";

/* ─── State ──────────────────────────────────────────────── */
let cart = {};               // { productId: { product, qty } }
let activeCategory = "All";
let searchQuery    = "";
let currentPage    = "home"; // home | products | cart | payment | confirm

/* ─── DOM Helpers ─────────────────────────────────────────── */
const $  = id  => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* ─── Page Navigation ────────────────────────────────────── */
function showPage(page) {
  currentPage = page;
  $$(".page").forEach(p => p.classList.remove("active"));
  const el = $(`page-${page}`);
  if (el) el.classList.add("active");

  // Update nav active state
  $$(".nav-link").forEach(a => {
    a.classList.toggle("active", a.dataset.page === page);
  });

  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Render page content
  if (page === "products") renderProducts();
  if (page === "cart")     renderCart();
  if (page === "payment")  renderPayment();
}

/* ─── Product Card SVG Illustrations ────────────────────── */
// Returns an inline SVG thumbnail based on category keyword
function getCategoryIcon(category) {
  const icons = {
    "Sparklers": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a0a2e"/>
      <line x1="40" y1="10" x2="40" y2="50" stroke="#f0c040" stroke-width="3" stroke-linecap="round"/>
      ${[0,45,90,135,180,225,270,315].map((a,i)=>{
        const r=a*(Math.PI/180), x1=40+Math.cos(r)*28, y1=40+Math.sin(r)*28,
              x2=40+Math.cos(r)*20, y2=40+Math.sin(r)*20;
        return `<line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}" stroke="#ffd700" stroke-width="2" opacity="${0.5+i*0.06}"/>`;
      }).join('')}
      <circle cx="40" cy="50" r="4" fill="#ffd700"/>
      <circle cx="40" cy="50" r="7" fill="none" stroke="#ff8c00" stroke-width="1.5" opacity="0.6"/>
    </svg>`,
    "Rockets": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0a1a2e"/>
      <polygon points="40,10 30,55 40,48 50,55" fill="#e83030"/>
      <polygon points="30,55 22,68 40,58" fill="#ff6600" opacity="0.8"/>
      <polygon points="50,55 58,68 40,58" fill="#ff6600" opacity="0.8"/>
      <circle cx="40" cy="38" r="5" fill="#ffe066"/>
      <ellipse cx="40" cy="62" rx="6" ry="10" fill="#ff4400" opacity="0.7"/>
    </svg>`,
    "Atom Bombs": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1e0a0a"/>
      <circle cx="40" cy="44" r="18" fill="#c0392b"/>
      <circle cx="40" cy="44" r="14" fill="#e74c3c"/>
      <rect x="37" y="22" width="6" height="12" rx="3" fill="#7f8c8d"/>
      <circle cx="40" cy="20" r="4" fill="#95a5a6"/>
      ${[0,60,120,180,240,300].map(a=>{
        const r=a*(Math.PI/180), x=40+Math.cos(r)*22, y=44+Math.sin(r)*22;
        return `<circle cx="${x}" cy="${y}" r="3" fill="#ff6b35" opacity="0.8"/>`;
      }).join('')}
    </svg>`,
    "Gift Boxes": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a0a1e"/>
      <rect x="16" y="36" width="48" height="32" rx="3" fill="#9b59b6"/>
      <rect x="16" y="30" width="48" height="10" rx="2" fill="#8e44ad"/>
      <rect x="37" y="30" width="6" height="38" fill="#e74c3c"/>
      <ellipse cx="40" cy="30" rx="10" ry="6" fill="none" stroke="#e74c3c" stroke-width="2"/>
      <circle cx="40" cy="24" r="3" fill="#e74c3c"/>
    </svg>`,
    "Chakkars": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0a1a0a"/>
      ${[0,1,2,3,4,5,6,7].map(i=>{
        const a=i*45*(Math.PI/180), x=40+Math.cos(a)*22, y=40+Math.sin(a)*22;
        return `<circle cx="${x}" cy="${y}" r="4" fill="#27ae60" opacity="${0.5+i*0.06}"/>`;
      }).join('')}
      <circle cx="40" cy="40" r="10" fill="none" stroke="#2ecc71" stroke-width="3"/>
      <circle cx="40" cy="40" r="4" fill="#f1c40f"/>
    </svg>`,
    "Flower Pots": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a1a0a"/>
      <polygon points="40,15 46,55 40,62 34,55" fill="#f39c12"/>
      ${[0,72,144,216,288].map(a=>{
        const r=a*(Math.PI/180), x=40+Math.cos(r)*18, y=35+Math.sin(r)*18;
        return `<circle cx="${x}" cy="${y}" r="7" fill="#e67e22" opacity="0.85"/>`;
      }).join('')}
      <circle cx="40" cy="35" r="8" fill="#f1c40f"/>
    </svg>`,
    "Maroons": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a0505"/>
      <rect x="30" y="20" width="20" height="32" rx="4" fill="#8B0000"/>
      <rect x="30" y="20" width="20" height="6" rx="2" fill="#c0392b"/>
      <rect x="37" y="12" width="6" height="12" rx="3" fill="#7f8c8d"/>
      ${[0,60,120,180,240,300].map(a=>{
        const r=a*(Math.PI/180), x=40+Math.cos(r)*28, y=40+Math.sin(r)*28;
        return `<line x1="40" y1="40" x2="${x}" y2="${y}" stroke="#ff4444" stroke-width="1.5" opacity="0.6"/>`;
      }).join('')}
    </svg>`,
    "Torches": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0a0a1a"/>
      <rect x="36" y="30" width="8" height="34" rx="4" fill="#3498db"/>
      <ellipse cx="40" cy="28" rx="8" ry="12" fill="#f39c12" opacity="0.9"/>
      <ellipse cx="40" cy="22" rx="5" ry="8" fill="#f1c40f"/>
      <ellipse cx="40" cy="18" rx="3" ry="5" fill="#fff" opacity="0.7"/>
    </svg>`,
    "Novelty": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0a0a1a"/>
      ${[0,30,60,90,120,150,180,210,240,270,300,330].map((a,i)=>{
        const r=a*(Math.PI/180), d=18+i%3*6, x=40+Math.cos(r)*d, y=40+Math.sin(r)*d;
        const colors=["#e74c3c","#3498db","#2ecc71","#f1c40f","#9b59b6"];
        return `<circle cx="${x}" cy="${y}" r="3" fill="${colors[i%5]}"/>`;
      }).join('')}
      <circle cx="40" cy="40" r="5" fill="#fff" opacity="0.9"/>
    </svg>`,
    "Aerial Shells": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#050510"/>
      ${[0,45,90,135,180,225,270,315].map((a,i)=>{
        const r=a*(Math.PI/180), x=40+Math.cos(r)*26, y=40+Math.sin(r)*26;
        const colors=["#e74c3c","#3498db","#2ecc71","#f1c40f","#9b59b6","#e67e22","#1abc9c","#e91e63"];
        return `<circle cx="${x}" cy="${y}" r="5" fill="${colors[i]}" opacity="0.9"/>`;
      }).join('')}
      <circle cx="40" cy="40" r="6" fill="#fff"/>
      <circle cx="40" cy="40" r="10" fill="none" stroke="#ffffff44" stroke-width="1"/>
    </svg>`,
    "Chinese Crackers": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a0505"/>
      ${[0,1,2,3,4].map(i=>`<rect x="${24+i*8}" y="24" width="6" height="34" rx="3" fill="#c0392b" opacity="${0.6+i*0.08}"/>`).join('')}
      <line x1="27" y1="24" x2="55" y2="24" stroke="#f39c12" stroke-width="2"/>
      <line x1="27" y1="22" x2="40" y2="12" stroke="#7f8c8d" stroke-width="1.5"/>
      <circle cx="40" cy="10" r="3" fill="#ffd700"/>
    </svg>`,
    "Celebration": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#0a0a0a"/>
      ${[0,40,80,120,160,200,240,280,320].map((a,i)=>{
        const r=a*(Math.PI/180), x1=40+Math.cos(r)*14, y1=40+Math.sin(r)*14,
              x2=40+Math.cos(r)*28, y2=40+Math.sin(r)*28;
        const colors=["#e74c3c","#f1c40f","#2ecc71","#3498db","#9b59b6"];
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colors[i%5]}" stroke-width="3" stroke-linecap="round"/>`;
      }).join('')}
      <circle cx="40" cy="40" r="10" fill="#f1c40f" opacity="0.9"/>
      <text x="40" y="44" text-anchor="middle" fill="#1a0a00" font-size="10" font-weight="bold">JOY</text>
    </svg>`,
    "Matches": `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="40" r="38" fill="#1a1005"/>
      ${[-12,-6,0,6,12].map((x,i)=>`
        <rect x="${40+x-2}" y="${22+i%2*4}" width="4" height="36" rx="2" fill="#8B4513" opacity="0.8"/>
        <circle cx="${40+x}" cy="${22+i%2*4}" r="4" fill="${i%2?"#e74c3c":"#f39c12"}"/>
      `).join('')}
    </svg>`,
  };
  return icons[category] || icons["Celebration"];
}

/* ─── Render Category Filters ────────────────────────────── */
function renderFilters() {
  const container = $("filter-tabs");
  if (!container) return;
  container.innerHTML = CATEGORIES.map(cat => `
    <button class="filter-btn${cat === activeCategory ? " active" : ""}"
            onclick="setCategory('${cat}')">${cat}</button>
  `).join("");
}

function setCategory(cat) {
  activeCategory = cat;
  renderFilters();
  renderProducts();
}

/* ─── Render Products ────────────────────────────────────── */
function renderProducts() {
  renderFilters();
  const grid = $("product-grid");
  if (!grid) return;

  let filtered = PRODUCTS.filter(p => {
    const matchCat  = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="no-results">
      <span class="no-results-icon">🔍</span>
      <p>No products found for "<strong>${searchQuery || activeCategory}</strong>"</p>
      <button class="btn-secondary" onclick="setCategory('All'); $('search-input').value=''; searchQuery='';">Show All</button>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const inCart   = cart[p.id] ? cart[p.id].qty : 0;
    const icon     = getCategoryIcon(p.category);
    return `
    <div class="product-card" id="pc-${p.id}">
      <div class="product-img">${icon}</div>
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-meta">
          <span class="product-unit">Per ${p.unit}</span>
          <span class="product-carton">Carton: ${p.carton}</span>
        </div>
        <div class="product-price">₹${p.price.toLocaleString("en-IN")}</div>
        <div class="product-actions">
          ${inCart === 0
            ? `<button class="btn-addcart" onclick="addToCart(${p.id})">+ Add to Cart</button>`
            : `<div class="qty-control">
                <button class="qty-btn" onclick="changeQty(${p.id},-1)">−</button>
                <span class="qty-display">${inCart}</span>
                <button class="qty-btn" onclick="changeQty(${p.id},1)">+</button>
               </div>`
          }
        </div>
      </div>
    </div>`;
  }).join("");
}

/* ─── Cart Logic ─────────────────────────────────────────── */
function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  cart[id] = cart[id] ? { ...cart[id], qty: cart[id].qty + 1 } : { product, qty: 1 };
  updateCartBadge();
  renderProducts(); // re-render to show qty control
  showCartToast(product.name);
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  updateCartBadge();
  renderProducts();
  if (currentPage === "cart") renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  updateCartBadge();
  renderCart();
  if (currentPage === "products") renderProducts();
}

function getCartTotal() {
  return Object.values(cart).reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

function getCartCount() {
  return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
  const badge = $("cart-badge");
  const count = getCartCount();
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  }
}

function showCartToast(name) {
  const toast = $("toast");
  if (!toast) return;
  toast.textContent = `✓ "${name.substring(0, 28)}${name.length > 28 ? "…" : ""}" added to cart`;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* ─── Render Cart Page ───────────────────────────────────── */
function renderCart() {
  const container = $("cart-items");
  const total     = getCartTotal();
  const count     = getCartCount();
  if (!container) return;

  if (count === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Browse our catalogue and add products to get started.</p>
        <button class="btn-primary" onclick="showPage('products')">Browse Products</button>
      </div>`;
    $("cart-summary").innerHTML = "";
    return;
  }

  container.innerHTML = Object.values(cart).map(({ product: p, qty }) => `
    <div class="cart-item">
      <div class="cart-item-img">${getCategoryIcon(p.category)}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-cat">${p.category} · ${p.unit}</div>
        <div class="cart-item-price">₹${p.price.toLocaleString("en-IN")} × ${qty} = 
          <strong>₹${(p.price * qty).toLocaleString("en-IN")}</strong>
        </div>
      </div>
      <div class="cart-item-controls">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(${p.id},-1)">−</button>
          <span class="qty-display">${qty}</span>
          <button class="qty-btn" onclick="changeQty(${p.id},1)">+</button>
        </div>
        <button class="btn-remove" onclick="removeFromCart(${p.id})">✕ Remove</button>
      </div>
    </div>`).join("");

  // Summary
  const isEligible = total >= MIN_ORDER;
  const statusClass = isEligible ? "status-ok" : "status-warn";
  const statusMsg   = isEligible
    ? `✅ Eligible for order! Total exceeds minimum of ₹${MIN_ORDER.toLocaleString("en-IN")}.`
    : `⚠️ Minimum order is ₹${MIN_ORDER.toLocaleString("en-IN")}. Add ₹${(MIN_ORDER - total).toLocaleString("en-IN")} more.`;

  $("cart-summary").innerHTML = `
    <div class="cart-summary-box">
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Items (${count})</span><span>₹${total.toLocaleString("en-IN")}</span></div>
      <div class="summary-row summary-total"><span>Grand Total</span><span>₹${total.toLocaleString("en-IN")}</span></div>
      <div class="cart-status ${statusClass}">${statusMsg}</div>
      <button class="btn-primary btn-full" ${!isEligible ? "disabled" : ""}
              onclick="${isEligible ? "showPage('payment')" : ""}">
        ${isEligible ? "Proceed to Payment →" : "Add More Items to Proceed"}
      </button>
      <button class="btn-secondary btn-full" onclick="showPage('products')">Continue Shopping</button>
    </div>`;
}

/* ─── Payment Page ───────────────────────────────────────── */
function renderPayment() {
  const total    = getCartTotal();
  const isToken  = total >= TOKEN_THRESHOLD;
  const payAmount= TOKEN_ADVANCE; // always ₹10,000 minimum payment
  const qrData   = `upi://pay?pa=${UPI_ID}&pn=SivakasiCrackers&am=${payAmount}&cu=INR&tn=OrderPayment`;

  $("payment-total").textContent    = `₹${total.toLocaleString("en-IN")}`;
  $("payment-upi").textContent      = UPI_ID;
  $("payment-amount").textContent   = `₹${payAmount.toLocaleString("en-IN")}`;

  const tokenNote = $("token-note");
  if (tokenNote) {
    tokenNote.style.display = isToken ? "block" : "none";
    tokenNote.innerHTML = isToken
      ? `💡 <strong>Your order total is ₹${total.toLocaleString("en-IN")}.</strong> You can pay ₹${TOKEN_ADVANCE.toLocaleString("en-IN")} as token advance now. Balance will be collected at delivery.`
      : `💡 Please pay ₹${payAmount.toLocaleString("en-IN")} to confirm your order.`;
    tokenNote.style.display = "block";
  }

  // Generate QR using a free QR API (CDN-based)
  const qrImg = $("qr-image");
  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}&color=ff6600&bgcolor=0d0d0d`;
    qrImg.alt = "UPI QR Code";
  }
}

function validatePaymentAndProceed() {
  const txnId  = $("txn-id").value.trim();
  const txnErr = $("txn-error");

  // Validate transaction ID
  if (!txnId || txnId.length < 6) {
    txnErr.textContent = "⚠️ Please enter a valid UPI Transaction ID (min 6 characters).";
    txnErr.style.display = "block";
    $("txn-id").focus();
    return;
  }
  txnErr.style.display = "none";

  // Validate customer form
  if (!validateCustomerForm()) return;

  // All valid — show confirmation
  showOrderConfirmation(txnId);
}

/* ─── Customer Form Validation ───────────────────────────── */
function validateCustomerForm() {
  const fields = [
    { id: "cust-name",    label: "Full Name",     regex: /^.{3,}$/,        msg: "Please enter your full name (min 3 characters)." },
    { id: "cust-mobile",  label: "Mobile Number", regex: /^[6-9]\d{9}$/,   msg: "Please enter a valid 10-digit Indian mobile number." },
    { id: "cust-address", label: "Address",       regex: /^.{10,}$/,       msg: "Please enter your full address (min 10 characters)." },
    { id: "cust-state",   label: "State",         regex: /^.{3,}$/,        msg: "Please enter your state." },
    { id: "cust-pincode", label: "Pincode",       regex: /^\d{6}$/,        msg: "Please enter a valid 6-digit pincode." },
  ];

  let valid = true;
  fields.forEach(f => {
    const el  = $(f.id);
    const err = $(`${f.id}-err`);
    if (!el) return;
    const val = el.value.trim();
    if (!f.regex.test(val)) {
      if (err) { err.textContent = `⚠️ ${f.msg}`; err.style.display = "block"; }
      el.classList.add("input-error");
      if (valid) el.focus();
      valid = false;
    } else {
      if (err) err.style.display = "none";
      el.classList.remove("input-error");
    }
  });

  return valid;
}

/* ─── Order Confirmation ─────────────────────────────────── */
function showOrderConfirmation(txnId) {
  const total   = getCartTotal();
  const name    = $("cust-name").value.trim();
  const mobile  = $("cust-mobile").value.trim();
  const address = $("cust-address").value.trim();
  const state   = $("cust-state").value.trim();
  const pincode = $("cust-pincode").value.trim();
  const orderId = "SC" + Date.now().toString().slice(-8).toUpperCase();
  const date    = new Date().toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" });

  // Build order items HTML
  const itemsHtml = Object.values(cart).map(({ product: p, qty }) =>
    `<tr>
       <td>${p.name}</td>
       <td>${p.unit}</td>
       <td class="num">${qty}</td>
       <td class="num">₹${p.price.toLocaleString("en-IN")}</td>
       <td class="num">₹${(p.price*qty).toLocaleString("en-IN")}</td>
     </tr>`
  ).join("");

  $("confirm-content").innerHTML = `
    <div class="confirm-header">
      <div class="confirm-icon">🎉</div>
      <h2>Order Confirmed!</h2>
      <p>Your order has been received. Our team will contact you shortly.</p>
    </div>

    <div class="confirm-meta">
      <div class="meta-item"><span>Order ID</span><strong>#${orderId}</strong></div>
      <div class="meta-item"><span>Date</span><strong>${date}</strong></div>
      <div class="meta-item"><span>Transaction ID</span><strong>${txnId}</strong></div>
      <div class="meta-item"><span>Contact</span><strong><a href="tel:${PHONE}">${PHONE}</a></strong></div>
    </div>

    <div class="confirm-section">
      <h4>📦 Order Items</h4>
      <div class="table-wrap">
        <table class="order-table">
          <thead><tr><th>Product</th><th>Unit</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr><td colspan="4"><strong>Grand Total</strong></td><td class="num"><strong>₹${total.toLocaleString("en-IN")}</strong></td></tr>
          </tfoot>
        </table>
      </div>
    </div>

    <div class="confirm-section">
      <h4>🏠 Delivery Details</h4>
      <div class="delivery-details">
        <p><strong>${name}</strong> | 📞 ${mobile}</p>
        <p>${address}</p>
        <p>${state} – ${pincode}</p>
      </div>
    </div>

    <div class="confirm-notice">
      <p>📞 Our team will contact you at <strong>${mobile}</strong> within 24 hours to confirm dispatch.</p>
      <p>For any queries, call us: <a href="tel:${PHONE}"><strong>${PHONE}</strong></a></p>
    </div>

    <button class="btn-primary btn-full" onclick="resetAndGoHome()">Place Another Order</button>
  `;

  showPage("confirm");
}

function resetAndGoHome() {
  cart = {};
  updateCartBadge();
  // Clear form
  ["cust-name","cust-mobile","cust-address","cust-state","cust-pincode","txn-id"].forEach(id => {
    const el = $(id);
    if (el) el.value = "";
  });
  showPage("home");
}

/* ─── Search ─────────────────────────────────────────────── */
function handleSearch(e) {
  searchQuery = e.target.value;
  if (currentPage !== "products") showPage("products");
  else renderProducts();
}

/* ─── Floating Cart Button ───────────────────────────────── */
function renderFloatingCart() {
  const total = getCartTotal();
  const count = getCartCount();
  const fab   = $("fab-cart");
  if (!fab) return;
  fab.style.display = count > 0 ? "flex" : "none";
  $("fab-total").textContent = `₹${total.toLocaleString("en-IN")}`;
}

/* ─── Live total watcher ─────────────────────────────────── */
function watchCartChanges() {
  const observer = new MutationObserver(() => renderFloatingCart());
  const badge = $("cart-badge");
  if (badge) observer.observe(badge, { childList: true, characterData: true, subtree: true });
}

/* ─── Init ───────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  // Nav clicks
  $$("[data-page]").forEach(el => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showPage(el.dataset.page);
    });
  });

  // Search input
  const searchInput = $("search-input");
  if (searchInput) searchInput.addEventListener("input", handleSearch);

  // Payment button
  const payBtn = $("pay-confirm-btn");
  if (payBtn) payBtn.addEventListener("click", validatePaymentAndProceed);

  // Clear errors on input
  ["cust-name","cust-mobile","cust-address","cust-state","cust-pincode","txn-id"].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener("input", () => {
      const err = $(`${id}-err`);
      if (err) err.style.display = "none";
      el.classList.remove("input-error");
    });
  });

  // Init
  updateCartBadge();
  watchCartChanges();
  showPage("home");

  // Particle animation on hero
  initParticles();
});

/* ─── Particle Animation ─────────────────────────────────── */
function initParticles() {
  const canvas = $("hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  // Sparks
  const sparks = Array.from({ length: 80 }, () => createSpark());

  function createSpark() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5 - 0.5,
      r: Math.random() * 2.5 + 0.5,
      alpha: Math.random(),
      color: `hsl(${Math.random() * 60 + 20}, 100%, 70%)`,
      life: Math.random(),
      decay: Math.random() * 0.005 + 0.002,
    };
  }

  function animateSparks() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sparks.forEach((s, i) => {
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;
      s.alpha = s.life;
      if (s.life <= 0 || s.x < 0 || s.x > canvas.width || s.y < 0 || s.y > canvas.height) {
        sparks[i] = createSpark();
        sparks[i].x = Math.random() * canvas.width;
        sparks[i].y = canvas.height * 0.7 + Math.random() * canvas.height * 0.3;
        return;
      }
      ctx.save();
      ctx.globalAlpha = s.alpha * 0.8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = s.color;
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(animateSparks);
  }

  animateSparks();
}
