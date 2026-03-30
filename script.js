const services = [
  { id: "srv-web", name: "تطوير مواقع الشركات", price: 9000, desc: "موقع تعريفي سريع ومتوافق مع SEO." },
  { id: "srv-store", name: "متجر إلكتروني", price: 14000, desc: "متجر كامل مع إدارة منتجات وطلبات." },
  { id: "srv-hosting", name: "استضافة وإدارة فنية", price: 2200, desc: "استضافة سنوية مع SSL ودعم فني." },
  { id: "srv-media", name: "إدارة سوشيال ميديا", price: 4500, desc: "خطة محتوى وتصميمات ومتابعة نشر." }
];

const packages = [
  { id: "pkg-basic", name: "باقة Start", price: 3500, desc: "10 منشورات + 4 تصاميم إعلانية شهريًا." },
  { id: "pkg-pro", name: "باقة Growth", price: 7000, desc: "20 منشور + إدارة حملتين إعلانيتين." },
  { id: "pkg-max", name: "باقة Scale", price: 12500, desc: "30 منشور + فيديوهات قصيرة + تقارير تفصيلية." }
];

const products = [
  { id: "prd-template", name: "قالب موقع شركة", price: 1500, desc: "تصميم جاهز وقابل للتعديل." },
  { id: "prd-brand", name: "Brand Kit", price: 1200, desc: "ألوان وخطوط ودليل استخدام الهوية." },
  { id: "prd-plan", name: "خطة محتوى 30 يوم", price: 900, desc: "أفكار منشورات جاهزة لمجالك." }
];

const allItems = [...services, ...packages, ...products];
let cart = JSON.parse(localStorage.getItem("shiftProCart") || "[]");

function formatPrice(price) {
  return new Intl.NumberFormat("ar-EG").format(price);
}

function renderCards(targetId, items, cta = "أضف للسلة") {
  const root = document.getElementById(targetId);
  root.innerHTML = items
    .map(
      (item) => `
      <article class="card">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="price">${formatPrice(item.price)} ج.م</div>
        <button class="btn btn-primary" data-add="${item.id}">${cta}</button>
      </article>
    `
    )
    .join("");
}

function saveCart() {
  localStorage.setItem("shiftProCart", JSON.stringify(cart));
}

function updateCartUI() {
  const count = document.getElementById("cartCount");
  const itemsWrap = document.getElementById("cartItems");
  const totalWrap = document.getElementById("cartTotal");

  count.textContent = String(cart.length);

  if (!cart.length) {
    itemsWrap.innerHTML = '<p>السلة فارغة حاليًا.</p>';
    totalWrap.textContent = "0";
    return;
  }

  itemsWrap.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div>${formatPrice(item.price)} ج.م</div>
        </div>
        <button class="icon-btn" data-remove="${index}">🗑️</button>
      </div>
    `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  totalWrap.textContent = formatPrice(total);
}

function addToCart(id) {
  const found = allItems.find((item) => item.id === id);
  if (!found) return;
  cart.push(found);
  saveCart();
  updateCartUI();
}

document.addEventListener("click", (event) => {
  const addId = event.target.getAttribute("data-add");
  if (addId) addToCart(addId);

  const removeIndex = event.target.getAttribute("data-remove");
  if (removeIndex !== null) {
    cart.splice(Number(removeIndex), 1);
    saveCart();
    updateCartUI();
  }
});

const drawer = document.getElementById("cartDrawer");
document.getElementById("cartButton").addEventListener("click", () => {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
});
document.getElementById("closeCart").addEventListener("click", () => {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
});

const checkoutDialog = document.getElementById("checkoutDialog");
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    alert("من فضلك أضف خدمة أو باقة أولًا.");
    return;
  }
  checkoutDialog.showModal();
});

document.getElementById("checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const order = {
    id: `SP-${Date.now()}`,
    customer: Object.fromEntries(formData.entries()),
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price, 0),
    status: "pending_payment"
  };

  localStorage.setItem("shiftProLatestOrder", JSON.stringify(order));
  alert(`تم إنشاء الطلب رقم ${order.id}. الخطوة التالية: ربط بوابة الدفع.`);
  cart = [];
  saveCart();
  updateCartUI();
  checkoutDialog.close();
  drawer.classList.remove("open");
});

renderCards("serviceGrid", services, "اطلب الخدمة");
renderCards("packageGrid", packages, "اشترك الآن");
renderCards("productGrid", products, "شراء الآن");
updateCartUI();
