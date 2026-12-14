import eventsData from "../data/eventsData.js";

// =========================================
// 0. MATH HELPER & COUNTDOWN TIMER (21 DEC)
// =========================================
const parsePrice = (price) => {
  if (typeof price === "number") return price;
  if (!price) return 0;
  return Number(String(price).replace(/[^0-9.]/g, '')) || 0;
};

const initHeroCountdown = () => {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMins");
  const secsEl = document.getElementById("cdSecs");
  const gridEl = document.getElementById("countdownGrid");
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetTime = new Date("2026-12-21T09:00:00+05:30").getTime();

  const updateTimer = () => {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (gridEl) {
        gridEl.innerHTML = '<div class="countdown-live-banner">VORTEX 14.0 IS LIVE!</div>';
      }
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minsEl.textContent = String(mins).padStart(2, "0");
    secsEl.textContent = String(secs).padStart(2, "0");
    return true;
  };

  if (updateTimer()) {
    const timerId = setInterval(() => {
      if (!updateTimer()) clearInterval(timerId);
    }, 1000);
  }
};

initHeroCountdown();

// =========================================
// 1. SPA TAB NAVIGATION & CACHE SYSTEM
// =========================================
const navTabs = document.querySelectorAll(".nav-tab, .nav-logo");
const tabContents = document.querySelectorAll(".tab-content");

const switchTab = (targetId) => {
  const targetContent = document.getElementById(targetId);
  if (!targetId || !targetContent) return;

  document.querySelectorAll(".nav-tab").forEach((item) => item.classList.remove("active"));
  const activeTab = document.querySelector(`.nav-tab[data-target="${targetId}"]`);
  if (activeTab) activeTab.classList.add("active");

  tabContents.forEach((content) => content.classList.remove("active"));
  targetContent.classList.add("active");
};

navTabs.forEach((tab) => {
  tab.addEventListener("click", (event) => {
    if (!tab.getAttribute("href") || tab.getAttribute("href") === "#") {
      event.preventDefault();
    }
    switchTab(tab.getAttribute("data-target"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

let savedState = null;
try {
  savedState = sessionStorage.getItem("vortex_page_state");
} catch (e) {}

const initialHash = window.location.hash.substring(1);

if (savedState) {
  try {
    const { tab, scrollY } = JSON.parse(savedState);
    switchTab(tab);
    setTimeout(() => window.scrollTo(0, scrollY), 50);
    sessionStorage.removeItem("vortex_page_state");
  } catch (e) {}
} else if (initialHash) {
  switchTab(initialHash);
}

window.addEventListener("beforeunload", () => {
  const activeTab = document.querySelector(".nav-tab.active");
  if (activeTab) {
    try {
      sessionStorage.setItem("vortex_page_state", JSON.stringify({
        tab: activeTab.getAttribute("data-target"),
        scrollY: window.scrollY
      }));
    } catch (e) {}
  }
});

// =========================================
// 2. THEME TOGGLE
// =========================================
const themeBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const htmlElement = document.documentElement;

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("vortex_theme") || "dark"; } catch (e) {}
htmlElement.setAttribute("data-theme", savedTheme);
if (themeIcon) themeIcon.className = savedTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";

themeBtn?.addEventListener("click", () => {
  const currentTheme = htmlElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  htmlElement.setAttribute("data-theme", newTheme);
  if (themeIcon) themeIcon.className = newTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  try { localStorage.setItem("vortex_theme", newTheme); } catch (e) {}
});

// =========================================
// 3. CART SIDEBAR & CLEAR CART
// =========================================
const cartToggleBtn = document.getElementById("cartToggleBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartSidebar = document.getElementById("cartSidebar");
const emptyCartBtn = document.getElementById("emptyCartBtn");

cartToggleBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = cartSidebar?.classList.toggle("active");
  if (isOpen) closeMenu();
});

closeCartBtn?.addEventListener("click", () => {
  cartSidebar?.classList.remove("active");
});

emptyCartBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  if (cart.length > 0) {
    cart = [];
    saveCart();
    updateCartUI();
  }
});

const checkoutBtn = document.getElementById("checkoutBtn");

checkoutBtn?.addEventListener("click", () => {
  if (cart.length === 0) {
    const msg = document.getElementById("discountMsg");
    if (msg) {
      msg.textContent = "Add at least one event before checking out!";
      msg.style.color = "#ff4757";
      setTimeout(() => {
        msg.style.color = "var(--primary-cyan)";
      }, 2000);
    }
    return;
  }

  saveCart();
  window.location.href = "./checkout.html";
});

// =========================================
// 3.5 FLYING PARTICLE ANIMATION LOGIC
// =========================================
const spawnFlyingParticle = (startX, startY, endX, endY, isRemoving = false) => {
  const particle = document.createElement("div");
  particle.className = "flying-particle";

  if (isRemoving) {
    particle.style.background = "#ff4757";
    particle.style.boxShadow = "0 0 15px #ff4757, 0 0 25px #ff4757";
  }

  particle.style.left = `${startX}px`;
  particle.style.top = `${startY}px`;
  document.body.appendChild(particle);

  void particle.offsetWidth;

  particle.style.transform = `translate3d(${endX - startX}px, ${endY - startY}px, 0) scale(0.2)`;
  particle.style.opacity = "0.2";

  setTimeout(() => particle.remove(), 900);
};

// =========================================
// 4. EVENT RENDERING (WITH NEW TAG, CLOSED STATE & STRIKETHROUGH PRICE)
// =========================================
const renderCategory = (categoryId, containerId) => {
  const items = eventsData.filter((event) => event.cat === categoryId || event.category === categoryId);
  const container = document.getElementById(containerId);
  if (!container) return;

  container.replaceChildren();

  items.forEach((item) => {
    const isNewEvent = Boolean(item.isNew || item.id === "dwsim");
    const card = document.createElement("div");
    card.className = isNewEvent ? "event-card event-card-new" : "event-card";
    card.id = `card-${item.id}`;

    if (isNewEvent) {
      const newBadge = document.createElement("span");
      newBadge.className = "new-event-tag";
      newBadge.textContent = "NEW";
      card.appendChild(newBadge);
    }

    const info = document.createElement("div");
    info.className = "event-info";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const description = document.createElement("p");
    description.textContent = item.desc;

    const price = document.createElement("div");
    price.className = "event-price";

    const currentPriceVal = parsePrice(item.price);
    const originalPriceVal = item.originalPrice ? parsePrice(item.originalPrice) : 0;

    if (originalPriceVal > currentPriceVal) {
      const oldPriceEl = document.createElement("del");
      oldPriceEl.className = "old-price";
      oldPriceEl.textContent = `₹${originalPriceVal}`;

      const newPriceEl = document.createElement("span");
      newPriceEl.textContent = `₹${currentPriceVal}`;

      const badgeEl = document.createElement("span");
      badgeEl.className = "discount-badge";
      const pctOff = Math.round(((originalPriceVal - currentPriceVal) / originalPriceVal) * 100);
      badgeEl.textContent = `${pctOff}% OFF`;

      price.append(oldPriceEl, newPriceEl, badgeEl);
    } else {
      price.textContent = `₹${currentPriceVal}`;
    }

    info.append(title, description, price);

    const infoButton = document.createElement("a");
    infoButton.className = "action-btn btn-info info-link";
    infoButton.textContent = "Info";
    infoButton.href = `./data/details/${item.id}.html`;
    infoButton.setAttribute("aria-label", `More information about ${item.name}`);

    // CART BUTTON CREATION
    const cartButton = document.createElement("button");
    cartButton.className = "action-btn btn-cart";
    cartButton.setAttribute("data-event-id", item.id);
    cartButton.style.marginLeft = "10px";

    if (item.closed) {
      cartButton.textContent = "Registration Closed";
      cartButton.disabled = true;
      cartButton.classList.add("reg-closed");
      cartButton.style.borderColor = "#ff4757";
      cartButton.style.background = "rgba(255, 71, 87, 0.12)";
      cartButton.style.color = "#ff4757";
      cartButton.style.cursor = "not-allowed";
      cartButton.style.opacity = "0.85";
    } else {
      cartButton.style.borderColor = "var(--primary-purple)";

      const isAdded = cart.some((cItem) => String(cItem.id) === String(item.id));
      if (isAdded) {
        cartButton.textContent = "Added";
        cartButton.classList.add("added-to-cart");
        cartButton.style.background = "var(--primary-purple)";
        cartButton.style.color = "#fff";
        cartButton.style.cursor = "default";
      } else {
        cartButton.textContent = "Add to Cart";
        cartButton.style.background = "transparent";
        cartButton.style.color = "var(--primary-purple)";
        cartButton.style.cursor = "pointer";
      }

      cartButton.addEventListener("mouseenter", () => {
        if (cartButton.classList.contains("added-to-cart")) return;
        cartButton.style.background = "var(--primary-purple)";
        cartButton.style.color = "#fff";
        cartButton.style.boxShadow = "0 0 12px rgba(189, 0, 255, 0.4)";
      });
      cartButton.addEventListener("mouseleave", () => {
        if (cartButton.classList.contains("added-to-cart")) return;
        cartButton.style.background = "transparent";
        cartButton.style.color = "var(--primary-purple)";
        cartButton.style.boxShadow = "none";
      });

      cartButton.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cartButton.classList.contains("added-to-cart")) return;
        window.handleAddToCart(item.id, item.name, item.category || item.cat, e.currentTarget);
      });
    }

    const btnContainer = document.createElement("div");
    btnContainer.style.position = "relative";
    btnContainer.style.zIndex = "10";
    btnContainer.append(infoButton, cartButton);

    card.append(info, btnContainer);
    container.appendChild(card);
  });
};

// =========================================
// 5. CART STATE
// =========================================
let cart = [];

try {
  const storedCart = JSON.parse(localStorage.getItem("vortex_cart") || "[]");
  if (Array.isArray(storedCart)) {
    cart = storedCart.filter((item) => item && ["general", "prodigy", "pharma"].includes(item.category));
  }
} catch (e) {
  cart = [];
}

// Drop closed or removed events from any previously cached cart
const prevCartLength = cart.length;
cart = cart
  .filter((item) => {
    const eventRecord = eventsData.find((e) => e.id === item.id);
    return eventRecord && !eventRecord.closed;
  })
  .map((item) => {
    const eventRecord = eventsData.find((e) => e.id === item.id);
    return {
      ...item,
      price: eventRecord ? parsePrice(eventRecord.price) : parsePrice(item.price),
      originalPrice: eventRecord && eventRecord.originalPrice ? parsePrice(eventRecord.originalPrice) : 0
    };
  });

let previousDiscountPercent = 0;
const saveCart = () => { try { localStorage.setItem("vortex_cart", JSON.stringify(cart)); } catch (e) {} };
if (cart.length !== prevCartLength) saveCart();

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

try {
  renderCategory("general", "grid-general");
  renderCategory("prodigy", "grid-prodigy");
  renderCategory("pharma", "grid-pharma");
} catch (e) {
  console.error("Error rendering categories:", e);
}

// =========================================
// 6. DISCOUNT CALCULATION & ONE-CLICK BUNDLES
// =========================================
const SR_IDP_IDS = ["sridp", "sridpmultistatements"];

const getCartBilling = () => {
  const eligibleItems = cart.filter((item) => !SR_IDP_IDS.includes(item.id));
  const ineligibleItems = cart.filter((item) => SR_IDP_IDS.includes(item.id));

  const counts = { general: 0, prodigy: 0, pharma: 0 };
  eligibleItems.forEach((item) => {
    if (Object.prototype.hasOwnProperty.call(counts, item.category)) {
      counts[item.category]++;
    }
  });

  // Dynamically count open bundle-eligible events per series
  const openTotals = { general: 0, prodigy: 0, pharma: 0 };
  eventsData.forEach((ev) => {
    if (ev.closed || SR_IDP_IDS.includes(ev.id)) return;
    const cat = ev.cat || ev.category;
    if (Object.prototype.hasOwnProperty.call(openTotals, cat)) {
      openTotals[cat]++;
    }
  });

  let completedSeries = 0;
  if (openTotals.general > 0 && counts.general === openTotals.general) completedSeries++;
  if (openTotals.prodigy > 0 && counts.prodigy === openTotals.prodigy) completedSeries++;
  if (openTotals.pharma > 0 && counts.pharma === openTotals.pharma) completedSeries++;

  let discountPercent = 0;
  let message = "Add more events to unlock series discounts!";

  if (completedSeries === 3) {
    discountPercent = 0.70;
    message = "All 3 series complete — 70% discount applied!";
  } else if (completedSeries === 2) {
    discountPercent = 0.65;
    message = "2 series complete — 65% discount applied!";
  } else if (completedSeries === 1) {
    discountPercent = 0.60;
    message = "1 full series complete — 60% discount applied!";
  } else if (eligibleItems.length >= 5) {
    discountPercent = 0.50;
    message = "5+ eligible events — 50% discount applied!";
  } else if (eligibleItems.length >= 3) {
    discountPercent = 0.30;
    message = `3+ eligible events — 30% discount applied! Add ${5 - eligibleItems.length} more for 50% off.`;
  } else if (eligibleItems.length > 0) {
    message = `Add ${Math.max(0, 3 - eligibleItems.length)} more eligible event(s) for 30% off.`;
  }

  const subtotal = cart.reduce((sum, item) => sum + parsePrice(item.price), 0);
  const eligibleSubtotal = eligibleItems.reduce((sum, item) => sum + parsePrice(item.price), 0);
  const excludedSubtotal = ineligibleItems.reduce((sum, item) => sum + parsePrice(item.price), 0);
  const discount = eligibleSubtotal * discountPercent;
  const total = eligibleSubtotal - discount + excludedSubtotal;

  return { subtotal, discount, total, discountPercent, message };
};

const getEligibleEventsForBundle = (bundleKey) => {
  return eventsData.filter((event) => {
    if (event.closed || SR_IDP_IDS.includes(event.id)) return false;
    const cat = event.cat || event.category;
    return bundleKey === "all" ? ["general", "prodigy", "pharma"].includes(cat) : cat === bundleKey;
  });
};

const bundleButtons = document.querySelectorAll(".bundle-add-btn[data-bundle]");
const BUNDLE_DEFAULT_LABELS = {
  general: '<i class="fa-solid fa-bolt" aria-hidden="true"></i> + Full General (60% OFF)',
  prodigy: '<i class="fa-solid fa-bolt" aria-hidden="true"></i> + Full Prodigy (60% OFF)',
  pharma: '<i class="fa-solid fa-bolt" aria-hidden="true"></i> + Full Pharma (60% OFF)',
  all: '<i class="fa-solid fa-crown" aria-hidden="true"></i> + All 3 Series (70% OFF)'
};

const syncBundleButtons = () => {
  bundleButtons.forEach((btn) => {
    const key = btn.getAttribute("data-bundle");
    const targetEvents = getEligibleEventsForBundle(key);
    const allInCart = targetEvents.length > 0 && targetEvents.every((ev) => cart.some((c) => String(c.id) === String(ev.id)));

    if (allInCart) {
      btn.classList.add("bundle-added");
      const labelName = key === "all" ? "All 3 Series" : `${key.charAt(0).toUpperCase() + key.slice(1)} Series`;
      btn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> ${labelName} Added`;
    } else {
      btn.classList.remove("bundle-added");
      btn.innerHTML = BUNDLE_DEFAULT_LABELS[key] || btn.innerHTML;
    }
  });
};

bundleButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const key = btn.getAttribute("data-bundle");
    const targetEvents = getEligibleEventsForBundle(key);

    let addedAny = false;
    targetEvents.forEach((ev) => {
      if (!cart.some((c) => String(c.id) === String(ev.id))) {
        cart.push({
          id: ev.id,
          name: ev.name,
          category: ev.cat || ev.category,
          price: parsePrice(ev.price),
          originalPrice: ev.originalPrice ? parsePrice(ev.originalPrice) : 0
        });
        addedAny = true;
      }
    });

    if (addedAny) {
      saveCart();
      if (cartToggleBtn) {
        const btnRect = btn.getBoundingClientRect();
        const iconRect = cartToggleBtn.getBoundingClientRect();
        spawnFlyingParticle(
          btnRect.left + btnRect.width / 2,
          btnRect.top + btnRect.height / 2,
          iconRect.left + iconRect.width / 2,
          iconRect.top + iconRect.height / 2
        );
      }
    }

    updateCartUI();
    cartSidebar?.classList.add("active");
  });
});

// =========================================
// 7. CART SUMMARY
// =========================================
const calculateCartTotals = () => {
  const billing = getCartBilling();
  const cartSubtotal = document.getElementById("cartSubtotal");
  const discountLabel = document.getElementById("discountLabel");
  const cartDiscount = document.getElementById("cartDiscount");
  const cartTotal = document.getElementById("cartTotal");
  const message = document.getElementById("discountMsg");

  if (cartSubtotal) cartSubtotal.textContent = formatINR(billing.subtotal);
  if (discountLabel) discountLabel.textContent = `Discount (${Math.round(billing.discountPercent * 100)}%)`;
  if (cartDiscount) cartDiscount.textContent = `-${formatINR(billing.discount)}`;
  if (cartTotal) cartTotal.textContent = formatINR(billing.total);
  if (message) message.textContent = billing.message;

  if (billing.discountPercent > previousDiscountPercent) {
    const discountContainer = document.getElementById("discountContainer");
    discountContainer?.classList.remove("celebrate-animation");
    if (discountContainer) {
      requestAnimationFrame(() => requestAnimationFrame(() => discountContainer.classList.add("celebrate-animation")));
    }
    if (message) {
      message.style.color = "var(--success-green)";
      setTimeout(() => { message.style.color = "var(--primary-cyan)"; }, 1200);
    }
  }
  previousDiscountPercent = billing.discountPercent;
};

// =========================================
// 8. UPDATE CART UI & HANDLERS
// =========================================
const updateCartUI = () => {
  const cartCountEl = document.getElementById("cartCount");
  if (cartCountEl) cartCountEl.textContent = cart.length;

  const emptyBtn = document.getElementById("emptyCartBtn");
  if (emptyBtn) emptyBtn.style.display = cart.length === 0 ? "none" : "flex";

  const list = document.getElementById("cartItemsList");
  if (list) {
    list.replaceChildren();

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.style.color = "var(--text-muted)";
      empty.style.textAlign = "center";
      empty.style.marginTop = "2rem";
      empty.textContent = "Cart is empty.";
      list.appendChild(empty);
    } else {
      cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");
        details.className = "item-details";

        const name = document.createElement("h4");
        name.textContent = item.name;
        const category = document.createElement("p");
        category.textContent = `${item.category} Series`;

        details.append(name, category);

        const right = document.createElement("div");
        right.style.display = "flex";
        right.style.alignItems = "center";
        right.style.gap = "1rem";

        const price = document.createElement("span");
        price.style.fontFamily = "'Orbitron'";
        price.style.fontSize = "0.85rem";
        price.textContent = formatINR(item.price);

        const removeButton = document.createElement("button");
        removeButton.className = "remove-item";
        removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-trash";
        removeButton.appendChild(icon);

        removeButton.addEventListener("click", (e) => {
          e.stopPropagation();
          window.handleRemoveFromCart(item.id, e.currentTarget);
        });

        right.append(price, removeButton);
        row.append(details, right);
        list.appendChild(row);
      });
    }
  }

  calculateCartTotals();
  syncBundleButtons();

  const allCartButtons = document.querySelectorAll(".btn-cart[data-event-id]");
  allCartButtons.forEach((btn) => {
    if (btn.classList.contains("reg-closed")) return;

    const eventId = String(btn.getAttribute("data-event-id"));
    const isInCart = cart.some((cItem) => String(cItem.id) === eventId);

    if (isInCart) {
      btn.textContent = "Added";
      btn.classList.add("added-to-cart");
      btn.style.background = "var(--primary-purple)";
      btn.style.color = "#fff";
      btn.style.cursor = "default";
      btn.style.boxShadow = "none";
    } else {
      btn.textContent = "Add to Cart";
      btn.classList.remove("added-to-cart");
      btn.style.background = "transparent";
      btn.style.color = "var(--primary-purple)";
      btn.style.cursor = "pointer";
    }
  });
};

window.handleAddToCart = (id, name, category, btnElement) => {
  const eventRecord = eventsData.find((e) => e.id === id);
  if (!eventRecord || eventRecord.closed) return;
  if (cart.some((item) => String(item.id) === String(id))) return;

  const itemPrice = parsePrice(eventRecord.price);
  const itemOriginalPrice = eventRecord.originalPrice ? parsePrice(eventRecord.originalPrice) : 0;

  cart.push({ id, name, category, price: itemPrice, originalPrice: itemOriginalPrice });
  saveCart();
  updateCartUI();

  if (btnElement && cartToggleBtn) {
    const btnRect = btnElement.getBoundingClientRect();
    const iconRect = cartToggleBtn.getBoundingClientRect();
    spawnFlyingParticle(
      btnRect.left + btnRect.width / 2,
      btnRect.top + btnRect.height / 2,
      iconRect.left + iconRect.width / 2,
      iconRect.top + iconRect.height / 2
    );
  }
};

window.handleRemoveFromCart = (id, removeBtnElement) => {
  if (removeBtnElement) {
    const startRect = removeBtnElement.getBoundingClientRect();
    const eventCard = document.getElementById(`card-${id}`);

    let endX = window.innerWidth / 2;
    let endY = window.innerHeight;

    if (eventCard) {
      const cardRect = eventCard.getBoundingClientRect();
      if (cardRect.top >= 0 && cardRect.bottom <= window.innerHeight) {
        endX = cardRect.left + cardRect.width / 2;
        endY = cardRect.top + cardRect.height / 2;
      }
    }

    spawnFlyingParticle(
      startRect.left + startRect.width / 2, startRect.top + startRect.height / 2,
      endX, endY,
      true
    );
  }

  cart = cart.filter((item) => String(item.id) !== String(id));
  saveCart();
  updateCartUI();
};

// =========================================
// 9. SVG PIE INTERACTIONS
// =========================================
const pieSlices = document.querySelectorAll(".pie-slice");
const tip = document.getElementById("nodeTip");

if (tip) {
  pieSlices.forEach((slice) => {
    slice.addEventListener("mouseenter", () => {
      const strongEl = tip.querySelector("strong");
      const spanEl = tip.querySelector("span");
      if (strongEl) strongEl.textContent = slice.getAttribute("data-title");
      if (spanEl) spanEl.textContent = slice.getAttribute("data-text");
      tip.classList.add("show");
    });
    slice.addEventListener("mousemove", (event) => {
      tip.style.left = `${event.clientX}px`;
      tip.style.top = `${event.clientY - 46}px`;
    });
    slice.addEventListener("mouseleave", () => tip.classList.remove("show"));
    slice.addEventListener("click", () => {
      tip.classList.remove("show");
      document.querySelector(`.nav-tab[data-target="${slice.getAttribute("data-target")}"]`)?.click();
    });
  });
}

// =========================================
// 10. MOBILE MENU, AUTO-CLOSE & NAVBAR SCROLL HIDE
// =========================================
const menuBtn = document.getElementById("menuToggleBtn");
const navLinksEl = document.querySelector(".nav-links");

const closeMenu = () => {
  menuBtn?.classList.remove("open");
  navLinksEl?.classList.remove("open");
  menuBtn?.setAttribute("aria-expanded", "false");
};

menuBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!navLinksEl) return;
  const isOpen = navLinksEl.classList.toggle("open");
  menuBtn.classList.toggle("open", isOpen);
  menuBtn.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) cartSidebar?.classList.remove("active");
});

// Auto-close mobile menu as soon as any nav link or logo is tapped
navLinksEl?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
    cartSidebar?.classList.remove("active");
  });
});

document.querySelector(".nav-logo")?.addEventListener("click", () => {
  closeMenu();
});

window.addEventListener("hashchange", closeMenu, { passive: true });

document.addEventListener("click", (event) => {
  if (!event.target?.closest?.(".navbar") && !event.target?.closest?.(".cart-sidebar")) {
    closeMenu();
    if (cartSidebar) cartSidebar.classList.remove("active");
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 768 && typeof animate === "function") animate();
});

const navbarEl = document.querySelector(".navbar");
let lastScrollY = window.scrollY;

const handleNavbarScroll = () => {
  if (!navbarEl) return;
  const currentY = Math.max(window.scrollY, 0);
  const delta = currentY - lastScrollY;

  if (Math.abs(delta) > 8) {
    const menuOpen = navLinksEl?.classList.contains("open");
    if (delta > 0 && currentY > navbarEl.offsetHeight && !menuOpen) {
      navbarEl.classList.add("nav-hidden");
      document.body.classList.add("nav-is-hidden");
    } else if (delta < 0) {
      navbarEl.classList.remove("nav-hidden");
      document.body.classList.remove("nav-is-hidden");
    }
    lastScrollY = currentY;
  }
  if (currentY <= 0) {
    navbarEl.classList.remove("nav-hidden");
    document.body.classList.remove("nav-is-hidden");
  }
};

window.addEventListener("scroll", handleNavbarScroll, { passive: true });

// Initial cart badge & bundle sync on page load
updateCartUI();