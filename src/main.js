import { categories, filterProducts, formatPrice, products } from "./catalog.js";
import "./style.css";

const grid = document.querySelector("#product-grid");
const categoryList = document.querySelector("#categories");
const searchInput = document.querySelector("#search");
const resultCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const drawer = document.querySelector("#bag-drawer");
const backdrop = document.querySelector("#drawer-backdrop");
const bagItems = document.querySelector("#bag-items");
const bagEmpty = document.querySelector("#bag-empty");
const bagFooter = document.querySelector("#bag-footer");
const toast = document.querySelector("#toast");
let activeCategory = "All";
let lastFocusedElement;
let toastTimeout;

function loadBag() {
  try {
    const saved = JSON.parse(localStorage.getItem("samsung-store-bag") || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

let bag = loadBag();

function renderCategories() {
  categoryList.innerHTML = categories.map((category) => `
    <button class="category-chip${activeCategory === category ? " active" : ""}" type="button" data-category="${category}" aria-pressed="${activeCategory === category}">${category}</button>
  `).join("");
}

function productArtwork(product) {
  const variations = {
    ultra: '<span class="camera-stack"></span><span class="art-screen"><i></i><b></b></span>',
    fold: '<span class="fold-left"><i></i></span><span class="fold-right"><i></i></span>',
    phone: '<span class="camera-stack"></span><span class="art-screen"><i></i><b></b></span>',
    edge: '<span class="camera-stack"></span><span class="art-screen"><i></i><b></b></span>',
    tablet: '<span class="camera-stack"></span><span class="art-screen"><i></i><b></b></span>',
    watch: '<span class="watch-face"><i></i><b></b></span>',
    "watch-green": '<span class="watch-face"><i></i><b></b></span>',
    buds: '<span class="bud bud-one"></span><span class="bud bud-two"></span><span class="bud-case"></span>'
  };
  return `<div class="product-art art-${product.art}" aria-hidden="true"><span class="art-orb"></span>${variations[product.art]}<span class="art-reflection"></span></div>`;
}

function renderProducts() {
  const visibleProducts = filterProducts(products, activeCategory, searchInput.value);
  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"}`;
  emptyState.hidden = visibleProducts.length !== 0;
  grid.hidden = visibleProducts.length === 0;
  grid.innerHTML = visibleProducts.map((product, index) => `
    <article class="product-card" style="--card-index:${index}">
      <div class="product-art-wrap">${productArtwork(product)}<span class="product-badge">${product.badge}</span><button class="quick-add" type="button" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button></div>
      <div class="product-meta"><div><span class="product-category">${product.category}</span><h3>${product.name}</h3><p>${product.detail}</p></div><span class="product-swatch" aria-hidden="true"></span></div>
      <div class="product-bottom"><div><strong>${formatPrice(product.price)}</strong>${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}</div><button class="text-add" type="button" data-add="${product.id}">Add to bag <span aria-hidden="true">↗</span></button></div>
    </article>
  `).join("");
}

function itemCount() {
  return Object.values(bag).reduce((total, quantity) => total + quantity, 0);
}

function persistBag() {
  const focusedControl = document.activeElement.closest("[data-quantity], [data-remove]");
  localStorage.setItem("samsung-store-bag", JSON.stringify(bag));
  renderBag();
  if (focusedControl) {
    const selector = focusedControl.hasAttribute("data-quantity")
      ? `[data-quantity="${focusedControl.dataset.quantity}"][data-delta="${focusedControl.dataset.delta}"]`
      : `[data-remove="${focusedControl.dataset.remove}"]`;
    (bagItems.querySelector(selector) || bagItems.querySelector("[data-quantity]") || document.querySelector("#close-bag")).focus();
  }
}

function renderBag() {
  const count = itemCount();
  document.querySelector("#bag-count").textContent = count;
  document.querySelector("#open-bag").setAttribute("aria-label", `Open shopping bag, ${count} ${count === 1 ? "item" : "items"}`);
  document.querySelector("#drawer-item-count").textContent = `(${count})`;
  const entries = products.filter((product) => bag[product.id] > 0);
  bagItems.innerHTML = entries.map((product) => `
    <article class="bag-item">
      ${productArtwork(product)}
      <div class="bag-item-info"><span class="product-category">${product.category}</span><h3>${product.name}</h3><strong>${formatPrice(product.price)}</strong>
        <div class="quantity-control" aria-label="Quantity for ${product.name}"><button type="button" data-quantity="${product.id}" data-delta="-1" aria-label="Remove one ${product.name}">−</button><span>${bag[product.id]}</span><button type="button" data-quantity="${product.id}" data-delta="1" aria-label="Add one ${product.name}">+</button><button class="remove-item" type="button" data-remove="${product.id}">Remove</button></div>
      </div>
    </article>
  `).join("");
  bagEmpty.hidden = count > 0;
  bagFooter.hidden = count === 0;
  const subtotal = entries.reduce((sum, product) => sum + product.price * bag[product.id], 0);
  document.querySelector("#subtotal").textContent = formatPrice(subtotal);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function openBag() {
  lastFocusedElement = document.activeElement;
  drawer.hidden = false;
  backdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector("#close-bag").focus();
}

function closeBag() {
  drawer.hidden = true;
  backdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  lastFocusedElement?.focus();
}

function addToBag(id) {
  bag[id] = (bag[id] || 0) + 1;
  persistBag();
  const product = products.find((item) => item.id === id);
  showToast(`${product.name} added to your bag`);
}

categoryList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

document.querySelectorAll("[data-nav-category]").forEach((link) => {
  link.addEventListener("click", () => {
    activeCategory = link.dataset.navCategory;
    renderCategories();
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToBag(button.dataset.add);
});

bagItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    bag[id] += Number(quantityButton.dataset.delta);
    if (bag[id] <= 0) delete bag[id];
    persistBag();
  } else if (removeButton) {
    delete bag[removeButton.dataset.remove];
    persistBag();
  }
});

document.querySelector("#open-bag").addEventListener("click", openBag);
document.querySelector("#close-bag").addEventListener("click", closeBag);
backdrop.addEventListener("click", closeBag);
document.addEventListener("keydown", (event) => {
  if (drawer.hidden) return;
  if (event.key === "Escape") {
    closeBag();
    return;
  }
  if (event.key === "Tab") {
    const focusableElements = [...drawer.querySelectorAll("button:not([disabled])")]
      .filter((element) => !element.closest("[hidden]"));
    const first = focusableElements[0];
    const last = focusableElements.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
document.querySelector("#drawer-shop").addEventListener("click", () => {
  closeBag();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#checkout").addEventListener("click", () => showToast("Checkout is not connected in this demo store"));
document.querySelector("#reset-filters").addEventListener("click", () => {
  activeCategory = "All";
  searchInput.value = "";
  renderCategories();
  renderProducts();
});

renderCategories();
renderProducts();
renderBag();
