"use strict";

const categories = {
  abayas: "العبايات",
  dresses: "الفساتين والجلابيات",
  skirts: "التنانير",
  scarves: "الطرح",
  accessories: "الإكسسوارات النسائية",
  shawls: "الجواكت والشيلان",
};

const products = {
  burgundy: { name: "عباية عنابية", image: 10, category: "abayas" },
  navy: { name: "عباية كحلية بتفاصيل مطرّزة", image: 20, category: "abayas" },
  dress1: { name: "جلابية خضراء من مجموعة الموسم", image: 21, category: "dresses" },
  dress2: { name: "فستان عاجي من مجموعة الموسم", image: 22, category: "dresses" },
  dress3: { name: "جلابية وردية بتطريز زهري", image: 23, category: "dresses" },
  skirt: { name: "تنورة صوف خفيف فاخر", image: 31, category: "skirts" },
  scarf: { name: "طرحة حرير بترولية منقوشة", image: 32, category: "scarves" },
  jewelry: { name: "إكسسوارات نسائية ذهبية اللون", image: 14, category: "accessories" },
  shawl1: { name: "شال عاجي بحواف زهرية", image: 40, category: "shawls" },
  shawl2: { name: "شال بنقشة هندسية", image: 39, category: "shawls" },
  shawl3: { name: "شال أسود بتطريز ذهبي", image: 38, category: "shawls" },
};

const info = {
  contact: ["خدمة العملاء", "قناة واتساب الخاصة بالمتجر تُفعّل بعد إضافة رقم خدمة العملاء."],
  tracking: ["تتبع الشحنة", "رابط التتبع يصلك بعد تأكيد الطلب وشحنه من المتجر."],
  returns: ["سياسة الاستبدال والاسترجاع", "استبدال واسترجاع خلال ١٤ يوماً وفق معايير الجودة وسياسة المتجر."],
  shipping: ["الشحن والتوصيل", "توصيل لكافة مدن المملكة. تظهر تفاصيل المناطق والتكلفة عند ربط خدمة الشحن."],
  sizes: ["دليل القياسات والأقمشة", "قارني الطول ومحيط الصدر والخصر بقياسات القطعة عند توفر جدول المقاسات في المتجر."],
  compliance: ["الامتثال التجاري", "بيانات السجل التجاري تُضاف عند تهيئة المتجر للبيع."],
  terms: ["الشروط والأحكام", "الأسعار النهائية وتفاصيل الشحن والطلبات تُحدّد عند تفعيل المتجر."],
  privacy: ["سياسة الخصوصية", "تحتفظ هذه المعاينة بالسلة والمفضلة في متصفحك."],
};

const get = (id) => document.getElementById(id);
const dialog = get("dialog");
const dialogBody = get("dialog-body");
let view = { type: "cart" };
let noticeTimer;

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("avella-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem("avella-" + key, JSON.stringify(value));
  } catch {
    // The current session retains its selections.
  }
}

const savedCart = read("cart", {});
const savedFavorites = read("favorites", []);
const cart = Object.fromEntries(Object.keys(products).filter((id) => Number.isInteger(savedCart[id]) && savedCart[id] > 0).map((id) => [id, savedCart[id]]));
const favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites.filter((id) => Object.hasOwn(products,id)) : []);

function sync() {
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  get("cart-total").textContent = count ? `${count} في السلة` : "السلة";
  get("fav-count").textContent = favorites.size;
  get("fav-count").hidden = favorites.size === 0;
  write("cart", cart);
  write("favorites", [...favorites]);
}

function notice(message) {
  const status = get("status");
  status.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { status.textContent = ""; }, 2500);
}

function productActions(id) {
  return `<div class="actions">
    <button type="button" class="button" data-add="${id}">أضيفي للسلة</button>
    <button type="button" class="button outline" data-favorite="${id}" aria-pressed="${favorites.has(id)}">${favorites.has(id) ? "إزالة من المفضلة" : "احفظي بالمفضلة"}</button>
  </div>`;
}

function cartActions(id) {
  return `<div class="actions">
    <button type="button" class="button outline" data-increase="${id}" aria-label="زيادة الكمية">+</button>
    <span class="amount" aria-label="الكمية">${cart[id]}</span>
    <button type="button" class="button outline" data-decrease="${id}" aria-label="تقليل الكمية">−</button>
    <button type="button" class="button outline" data-remove="${id}">إزالة</button>
  </div>`;
}

function row(id, inCart = false) {
  const product = products[id];
  return `<article class="dialog-row">
    <img src="assets/Frame${product.image}.webp" alt="">
    <div><h3><button type="button" class="button outline" data-product="${id}">${product.name}</button></h3>
    ${inCart ? cartActions(id) : productActions(id)}</div>
  </article>`;
}

function listing(title, ids, empty = "لا توجد منتجات مطابقة.") {
  get("dialog-title").textContent = title;
  dialogBody.innerHTML = ids.length ? ids.map((id) => row(id,view.type === "cart")).join("") : `<p>${empty}</p>`;
}

function render() {
  const { type, id, matches } = view;
  if (type === "cart") {
    listing("سلة المشتريات", Object.keys(cart), "سلتك فارغة.");
    if (Object.keys(cart).length) {
      const note = document.createElement("p");
      note.className = "cart-note";
      note.textContent = "سلة تجريبية. تُحفظ الاختيارات في هذا المتصفح.";
      dialogBody.append(note);
    }
  } else if (type === "favorites") {
    listing("المفضلة", [...favorites], "احفظي القطع التي أعجبتك من أي مجموعة.");
  } else if (type === "search") {
    listing("نتائج البحث", matches);
  } else if (type === "category") {
    const ids = id === "skirts-scarves" ? ["skirts","scarves"] : [id];
    listing(id === "skirts-scarves" ? "التنانير والطرح" : categories[id], Object.keys(products).filter((key) => ids.includes(products[key].category)));
  } else if (type === "product") {
    const product = products[id];
    get("dialog-title").textContent = product.name;
    dialogBody.innerHTML = `<img class="product-image" src="assets/Frame${product.image}.webp" alt="${product.name}"><p class="card-note">${categories[product.category]}</p>${productActions(id)}`;
  } else if (type === "info") {
    const [title, copy] = info[id];
    get("dialog-title").textContent = title;
    dialogBody.innerHTML = `<p>${copy}</p>`;
  } else {
    get("dialog-title").textContent = "خدمة العملاء";
    dialogBody.innerHTML = Object.entries(info).slice(0,5).map(([key,[title]]) => `<p class="card-note"><button type="button" class="button outline" data-info="${key}">${title}</button></p>`).join("");
  }
}

function open(type,id,matches) {
  view = { type, id, matches };
  render();
  if (!dialog.open) dialog.showModal();
  else get("close").focus();
}

function normalize(value) {
  return value.toLowerCase().replace(/[\u064b-\u065f\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
}

get("search").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = normalize(get("query").value).trim();
  if (!query) return;
  const words = query.split(/\s+/);
  const matches = Object.keys(products).filter((id) => words.every((word) => normalize(products[id].name + " " + categories[products[id].category]).includes(word) || normalize(products[id].name + " " + categories[products[id].category]).includes(word.replace(/^ال/,""))));
  open("search", null, matches);
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const data = button.dataset;
  if (data.category) open("category",data.category);
  if (data.product) open("product",data.product);
  if (data.info) open("info",data.info);
  if (data.panel) open(data.panel);
  const { add, increase, decrease, remove, favorite } = data;
  if (!(add || increase || decrease || remove || favorite)) return;
  if (add || increase) {
    const id = add || increase;
    cart[id] = (cart[id] ?? 0) + 1;
    if (add) notice("أُضيفت القطعة للسلة.");
  }
  if (decrease && --cart[decrease] <= 0) delete cart[decrease];
  if (remove) delete cart[remove];
  if (favorite) {
    if (favorites.has(favorite)) favorites.delete(favorite);
    else favorites.add(favorite);
  }
  sync();
  if (dialog.open) {
    render();
    const replacement = [...dialogBody.querySelectorAll("button")].find((candidate) => ["add","increase","decrease","favorite","remove"].some((key) => data[key] && candidate.dataset[key] === data[key]));
    (replacement ?? get("close")).focus();
  }
});

get("close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

const preferences = matchMedia("(prefers-reduced-motion: reduce)");
const motion = get("motion");
let paused = false;

function updateMotion() {
  document.body.classList.toggle("motion-off", paused || preferences.matches);
  motion.hidden = preferences.matches;
  motion.textContent = paused ? "▶" : "❚❚";
  motion.setAttribute("aria-label", paused ? "تشغيل حركة الصفحة" : "إيقاف حركة الصفحة");
}

motion.addEventListener("click", () => { paused = !paused; updateMotion(); });
preferences.addEventListener("change",updateMotion);
updateMotion();

if ("IntersectionObserver" in window) {
  document.body.classList.add("motion-ready");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
}

sync();
