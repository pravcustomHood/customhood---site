const CART_KEY = "customhood_cart_v1";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = count;
  });
}

function formatMoney(n) {
  return "RM " + n.toFixed(2);
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  alert("Added to cart ✅");
}

function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCartPage();
}

function changeQty(id, newQty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;

  const qty = Number(newQty);
  if (!Number.isFinite(qty) || qty < 1) return;

  item.qty = qty;
  saveCart(cart);
  renderCartPage();
}

function clearCart() {
  saveCart([]);
  renderCartPage();
}

function calcTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal === 0 ? 0 : 8; // simple flat shipping
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}

/* CART PAGE RENDER */
function renderCartPage() {
  const root = document.getElementById("cartRoot");
  if (!root) return;

  const cart = getCart();
  if (cart.length === 0) {
    root.innerHTML = `
      <div class="card p-4">
        <h4 class="mb-2">Your cart is empty</h4>
        <p class="small-muted mb-3">Go to Products and add a hoodie first.</p>
        <a class="btn btn-dark" href="products.html">Browse Products</a>
      </div>
    `;
    return;
  }

  const { subtotal, shipping, total } = calcTotals(cart);

  const rows = cart.map(item => `
    <tr>
      <td>
        <div class="fw-semibold">${item.name}</div>
        <div class="small-muted">${item.desc}</div>
      </td>
      <td class="text-nowrap">${formatMoney(item.price)}</td>
      <td style="max-width:140px;">
        <input class="form-control" type="number" min="1" value="${item.qty}"
          onchange="changeQty('${item.id}', this.value)">
      </td>
      <td class="text-nowrap">${formatMoney(item.price * item.qty)}</td>
      <td class="text-end">
        <button class="btn btn-outline-danger btn-sm" onclick="removeFromCart('${item.id}')">Remove</button>
      </td>
    </tr>
  `).join("");

  root.innerHTML = `
    <div class="card p-3 p-md-4">
      <h3 class="mb-3">Shopping Cart</h3>
      <div class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr>
              <th>Item</th>
              <th class="text-nowrap">Price</th>
              <th style="width:160px;">Qty</th>
              <th class="text-nowrap">Line Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>

      <div class="d-flex flex-column flex-md-row justify-content-between gap-3 mt-3">
        <div>
          <button class="btn btn-outline-secondary" onclick="clearCart()">Clear Cart</button>
          <a class="btn btn-dark ms-2" href="products.html">Continue Shopping</a>
        </div>

        <div class="text-md-end">
          <div class="small-muted">Subtotal: <span class="fw-semibold">${formatMoney(subtotal)}</span></div>
          <div class="small-muted">Shipping: <span class="fw-semibold">${formatMoney(shipping)}</span></div>
          <div class="fs-5 mt-1">Total: <span class="fw-bold">${formatMoney(total)}</span></div>
          <button class="btn btn-success mt-2" onclick="alert('Checkout demo ✅ (next step we build real checkout)')">
            Checkout
          </button>
        </div>
      </div>
    </div>
  `;
}

/* INIT */
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderCartPage();
});
