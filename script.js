const products = [
  { id: 1, name: "বার্গার", price: 120, icon: "🍔" },
  { id: 2, name: "পিজ্জা", price: 500, icon: "🍕" },
  { id: 3, name: "ফ্রাইস", price: 100, icon: "🍟" },
  { id: 4, name: "কোক", price: 50, icon: "🥤" },
  { id: 5, name: "চিকেন রোল", price: 180, icon: "🌯" },
  { id: 6, name: "পাস্তা", price: 260, icon: "🍝" },
  { id: 7, name: "রুই মাছ", price: 300, icon: "🐟" },
  { id: 8, name: "ভাত", price: 40, icon: "🍚" },
  { id: 9, name: "চিকেন কারি", price: 220, icon: "🍗" },
  { id: 10, name: "ডাল", price: 60, icon: "🥣" },
  { id: 11, name: "জাউ", price: 80, icon: "🍲" }
];
  


const LAST_BILL_KEY = "xRestaurantLastBill";
const DAILY_SALES_KEY = "xRestaurantDailySales";

let cart = [];

const productList = document.getElementById("productList");
const menuCount = document.getElementById("menuCount");
const cartList = document.getElementById("cartList");
const customerPhone = document.getElementById("customerPhone");
const formMessage = document.getElementById("formMessage");
const subtotalAmount = document.getElementById("subtotalAmount");
const vatAmount = document.getElementById("vatAmount");
const totalAmount = document.getElementById("totalAmount");
const clearOrderBtn = document.getElementById("clearOrderBtn");
const printVoucherBtn = document.getElementById("printVoucherBtn");
const clearSalesBtn = document.getElementById("clearSalesBtn");

const receiptDate = document.getElementById("receiptDate");
const receiptPhone = document.getElementById("receiptPhone");
const receiptItems = document.getElementById("receiptItems");
const receiptSubtotal = document.getElementById("receiptSubtotal");
const receiptVat = document.getElementById("receiptVat");
const receiptTotal = document.getElementById("receiptTotal");

const salesDate = document.getElementById("salesDate");
const billsCount = document.getElementById("billsCount");
const productsSoldCount = document.getElementById("productsSoldCount");
const dailyTotalAmount = document.getElementById("dailyTotalAmount");
const dailySalesBody = document.getElementById("dailySalesBody");

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
  return new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function formatCurrency(amount) {
  return `৳${Number(amount).toFixed(2)}`;
}

function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const vat = subtotal * 0.1;
  const total = subtotal + vat;

  return { subtotal, vat, total };
}

function emptyDailySales(date = todayKey()) {
  return {
    date,
    bills: 0,
    totalQuantity: 0,
    subtotal: 0,
    vat: 0,
    total: 0,
    products: {}
  };
}

function getDailySales() {
  const savedData = localStorage.getItem(DAILY_SALES_KEY);

  if (!savedData) {
    return emptyDailySales();
  }

  try {
    const dailySales = JSON.parse(savedData);

    if (dailySales.date !== todayKey()) {
      return emptyDailySales();
    }

    return {
      ...emptyDailySales(),
      ...dailySales,
      products: dailySales.products || {}
    };
  } catch {
    localStorage.removeItem(DAILY_SALES_KEY);
    return emptyDailySales();
  }
}

function saveDailySales(dailySales) {
  localStorage.setItem(DAILY_SALES_KEY, JSON.stringify(dailySales));
}

function saveLastBill() {
  localStorage.setItem(
    LAST_BILL_KEY,
    JSON.stringify({
      phone: customerPhone.value.trim(),
      cart,
      totals: calculateTotals(),
      savedAt: new Date().toISOString()
    })
  );
}

function loadLastBill() {
  const savedBill = localStorage.getItem(LAST_BILL_KEY);

  if (!savedBill) {
    return;
  }

  try {
    const bill = JSON.parse(savedBill);
    cart = Array.isArray(bill.cart) ? bill.cart : [];
    customerPhone.value = bill.phone || "";
  } catch {
    localStorage.removeItem(LAST_BILL_KEY);
  }
}

function renderProducts() {
  productList.innerHTML = "";
  menuCount.textContent = `${products.length} Items`;

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-icon" aria-hidden="true">${product.icon}</div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${formatCurrency(product.price)}</p>
      </div>
      <button class="add-btn" type="button" data-id="${product.id}">Add</button>
    `;
    productList.appendChild(card);
  });
}

function renderCart() {
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = `<div class="empty-cart">No products selected yet.</div>`;
  }

  cart.forEach((item) => {
    const row = document.createElement("article");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <p class="cart-title">${item.name}</p>
        <p class="cart-price">${formatCurrency(item.price)} x ${item.quantity} = ${formatCurrency(item.price * item.quantity)}</p>
      </div>
      <div class="cart-actions">
        <div class="qty-control" aria-label="Quantity controls for ${item.name}">
          <button class="qty-btn" type="button" data-action="decrease" data-id="${item.id}">-</button>
          <span class="qty-number">${item.quantity}</span>
          <button class="qty-btn" type="button" data-action="increase" data-id="${item.id}">+</button>
        </div>
        <button class="remove-btn" type="button" aria-label="Remove ${item.name}" data-action="remove" data-id="${item.id}">×</button>
      </div>
    `;
    cartList.appendChild(row);
  });

  updateTotals();
  saveLastBill();
}

function updateTotals() {
  const totals = calculateTotals();

  subtotalAmount.textContent = formatCurrency(totals.subtotal);
  vatAmount.textContent = formatCurrency(totals.vat);
  totalAmount.textContent = formatCurrency(totals.total);
}

function renderDailySales() {
  const dailySales = getDailySales();
  const soldProducts = Object.values(dailySales.products);

  salesDate.textContent = formatDate(dailySales.date);
  billsCount.textContent = dailySales.bills;
  productsSoldCount.textContent = dailySales.totalQuantity;
  dailyTotalAmount.textContent = formatCurrency(dailySales.total);

  dailySalesBody.innerHTML = "";

  if (soldProducts.length === 0) {
    dailySalesBody.innerHTML = `
      <tr>
        <td class="empty-sales" colspan="3">No sales saved for today yet.</td>
      </tr>
    `;
    return;
  }

  soldProducts
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((item) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>${formatCurrency(item.amount)}</td>
      `;
      dailySalesBody.appendChild(row);
    });
}

function addSaleToDailyData() {
  const dailySales = getDailySales();
  const totals = calculateTotals();

  dailySales.bills += 1;
  dailySales.subtotal += totals.subtotal;
  dailySales.vat += totals.vat;
  dailySales.total += totals.total;

  cart.forEach((item) => {
    const existing = dailySales.products[item.id] || {
      id: item.id,
      name: item.name,
      quantity: 0,
      amount: 0
    };

    existing.quantity += item.quantity;
    existing.amount += item.price * item.quantity;
    dailySales.totalQuantity += item.quantity;
    dailySales.products[item.id] = existing;
  });

  saveDailySales(dailySales);
  renderDailySales();
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else if (product) {
    cart.push({ ...product, quantity: 1 });
  }

  formMessage.textContent = "";
  formMessage.classList.remove("success");
  renderCart();
}

function updateQuantity(productId, action) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;
  }

  cart = cart.filter((cartItem) => cartItem.quantity > 0);
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  renderCart();
}

function clearOrder() {
  cart = [];
  customerPhone.value = "";
  formMessage.textContent = "";
  formMessage.classList.remove("success");
  localStorage.removeItem(LAST_BILL_KEY);
  renderCart();
}

function clearDailySales() {
  const confirmed = confirm("Clear today's saved sales data?");

  if (!confirmed) {
    return;
  }

  localStorage.setItem(DAILY_SALES_KEY, JSON.stringify(emptyDailySales()));
  renderDailySales();
}

function resetOrderAfterPrint() {
  cart = [];
  customerPhone.value = "";
  renderCart();
  localStorage.removeItem(LAST_BILL_KEY);
}

function buildReceipt() {
  const totals = calculateTotals();
  const now = new Date();

  receiptDate.textContent = now.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short"
  });
  receiptPhone.textContent = customerPhone.value.trim();
  receiptSubtotal.textContent = formatCurrency(totals.subtotal);
  receiptVat.textContent = formatCurrency(totals.vat);
  receiptTotal.textContent = formatCurrency(totals.total);

  receiptItems.innerHTML = "";

  cart.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>${formatCurrency(item.price * item.quantity)}</td>
    `;
    receiptItems.appendChild(row);
  });
}

function printVoucher() {
  const phone = customerPhone.value.trim();

  formMessage.classList.remove("success");

  if (!phone) {
    formMessage.textContent = "Please enter customer phone number before printing.";
    customerPhone.focus();
    return;
  }

  if (cart.length === 0) {
    formMessage.textContent = "Please add at least one product before printing.";
    return;
  }

  buildReceipt();
  addSaleToDailyData();
  saveLastBill();
  formMessage.textContent = "Sale saved in today's report.";
  formMessage.classList.add("success");
  window.print();
  resetOrderAfterPrint();
}

productList.addEventListener("click", (event) => {
  const button = event.target.closest(".add-btn");

  if (!button) {
    return;
  }

  addToCart(Number(button.dataset.id));
});

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "remove") {
    removeFromCart(productId);
    return;
  }

  updateQuantity(productId, action);
});

customerPhone.addEventListener("input", () => {
  formMessage.textContent = "";
  formMessage.classList.remove("success");
  saveLastBill();
});

clearOrderBtn.addEventListener("click", clearOrder);
clearSalesBtn.addEventListener("click", clearDailySales);
printVoucherBtn.addEventListener("click", printVoucher);

loadLastBill();
renderProducts();
renderCart();
renderDailySales();
