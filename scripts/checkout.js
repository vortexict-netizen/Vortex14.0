import eventsData from "../data/eventsData.js";

// =========================================
// RECAPTCHA SITE KEY & CACHE KEY
// =========================================
const RECAPTCHA_SITE_KEY = "6LcIgeAtAAAAAJuakH7S9z9eNDTFvsW7ilxBkxYf";
const CHECKOUT_DRAFT_KEY = "vortex_checkout_draft";

// =========================================
// 0. IN-PAGE GLASSMORPHIC MODAL, PROGRESS & SHAREABLE PASS HELPERS
// =========================================
function drawVortexLogo(c, cx, cy, scale = 1) {
    const deg = (d) => (d * Math.PI) / 180;
    const drawArc = (r, startDeg, endDeg, color, width) => {
        c.beginPath();
        c.arc(cx, cy, r * scale, deg(startDeg), deg(endDeg));
        c.strokeStyle = color;
        c.lineWidth = width * scale;
        c.lineCap = "butt";
        c.stroke();
    };

    c.save();
    c.shadowColor = "rgba(0, 243, 255, 0.25)";
    c.shadowBlur = 18 * scale;

    // Outer ring (white + blue)
    drawArc(76, 195, 268, "#ffffff", 7.5);
    drawArc(76, 278, 352, "#ffffff", 7.5);
    drawArc(76, 14, 62, "#ffffff", 7.5);
    drawArc(76, 70, 86, "#ffffff", 7.5);
    drawArc(76, 110, 178, "#45aaf2", 7.5);

    // Middle ring (yellow + blue)
    drawArc(63, 300, 352, "#45aaf2", 7.5);
    drawArc(63, 215, 262, "#ffd93d", 7.5);
    drawArc(63, 45, 195, "#ffd93d", 7.5);

    // Inner ring (red)
    drawArc(50, 160, 355, "#ff5a4d", 7.5);
    drawArc(50, 15, 115, "#ff5a4d", 7.5);

    // Center 3-slice pie
    const drawSlice = (ox, oy, startDeg, endDeg, color) => {
        c.beginPath();
        c.moveTo(cx + ox * scale, cy + oy * scale);
        c.arc(cx + ox * scale, cy + oy * scale, 24 * scale, deg(startDeg), deg(endDeg));
        c.closePath();
        c.fillStyle = color;
        c.fill();
    };

    drawSlice(0, -2.5, 210, 330, "#ffd93d");
    drawSlice(2.2, 1.3, 330, 90, "#ff5a4d");
    drawSlice(-2.2, 1.3, 90, 210, "#45aaf2");

    c.restore();
}

function downloadVortexPass({ name, college, events }) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const c = canvas.getContext("2d");
    if (!c) return;

    // 1. Dark Space Background
    const bgGrad = c.createLinearGradient(0, 0, 1080, 1920);
    bgGrad.addColorStop(0, "#05050a");
    bgGrad.addColorStop(0.5, "#0d0a1a");
    bgGrad.addColorStop(1, "#05070e");
    c.fillStyle = bgGrad;
    c.fillRect(0, 0, 1080, 1920);

    // Ambient Cyan & Purple Glow Orbs
    const drawOrb = (x, y, r, color) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
    };
    drawOrb(200, 320, 480, "rgba(189, 0, 255, 0.28)");
    drawOrb(900, 1520, 520, "rgba(0, 243, 255, 0.24)");

    // 2. Glassmorphic Card Frame
    const cardX = 80;
    const cardY = 140;
    const cardW = 920;
    const cardH = 1640;
    const radius = 44;

    c.save();
    c.beginPath();
    c.roundRect(cardX, cardY, cardW, cardH, radius);
    c.fillStyle = "rgba(20, 20, 28, 0.88)";
    c.fill();
    const borderGrad = c.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, "#00f3ff");
    borderGrad.addColorStop(1, "#bd00ff");
    c.lineWidth = 4;
    c.strokeStyle = borderGrad;
    c.stroke();
    c.restore();

    // 3. Vortex Logo at Top (Transparent BG)
    drawVortexLogo(c, 540, 265, 1.08);

    // 4. Social Story Header
    c.textAlign = "center";
    c.fillStyle = "#00f3ff";
    c.font = "700 30px Orbitron, sans-serif";
    c.fillText("I'M HEADING TO", 540, 405);

    const titleGrad = c.createLinearGradient(280, 0, 800, 0);
    titleGrad.addColorStop(0, "#00f3ff");
    titleGrad.addColorStop(1, "#bd00ff");
    c.fillStyle = titleGrad;
    c.font = "900 84px Orbitron, sans-serif";
    c.fillText("VORTEX 14.0", 540, 498);

    c.fillStyle = "rgba(255,255,255,0.72)";
    c.font = "500 28px Inter, sans-serif";
    c.fillText("ICT MUMBAI  •  EQUINEXUS  •  DEC 2026", 540, 552);

    // Divider
    c.strokeStyle = "rgba(255,255,255,0.14)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(150, 598);
    c.lineTo(930, 598);
    c.stroke();

    // 5. Participant Details
    c.textAlign = "left";
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.font = "600 26px Inter, sans-serif";
    c.fillText("PARTICIPANT", 150, 662);

    c.fillStyle = "#ffffff";
    c.font = "700 48px Orbitron, sans-serif";
    const clippedName = name.length > 22 ? `${name.slice(0, 21)}…` : name;
    c.fillText(clippedName.toUpperCase(), 150, 724);

    c.fillStyle = "rgba(255,255,255,0.75)";
    c.font = "400 30px Inter, sans-serif";
    const clippedCollege = college.length > 42 ? `${college.slice(0, 41)}…` : college;
    c.fillText(clippedCollege, 150, 778);

    // 6. Events Lineup
    c.fillStyle = "#00f3ff";
    c.font = "700 28px Orbitron, sans-serif";
    c.fillText(`MY EVENTS (${events.length})`, 150, 868);

    const maxVisible = 8;
    const shownEvents = events.slice(0, maxVisible);
    let yCursor = 930;

    shownEvents.forEach((evName) => {
        c.fillStyle = "rgba(255,255,255,0.06)";
        c.beginPath();
        c.roundRect(150, yCursor - 42, 780, 56, 14);
        c.fill();

        c.fillStyle = "#bd00ff";
        c.beginPath();
        c.arc(185, yCursor - 14, 7, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = "#ffffff";
        c.font = "500 28px Inter, sans-serif";
        const label = evName.length > 36 ? `${evName.slice(0, 35)}…` : evName;
        c.fillText(label, 212, yCursor - 4);
        yCursor += 70;
    });

    if (events.length > maxVisible) {
        c.fillStyle = "#ffd93d";
        c.font = "600 26px Inter, sans-serif";
        c.fillText(`+ ${events.length - maxVisible} more event(s)`, 155, yCursor + 6);
    }

    // 7. Bottom Footer (Registration Date + Disclaimer, No UTR/Amount)
    c.setLineDash([12, 10]);
    c.strokeStyle = "rgba(255,255,255,0.2)";
    c.beginPath();
    c.moveTo(150, 1555);
    c.lineTo(930, 1555);
    c.stroke();
    c.setLineDash([]);

    const regDate = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).toUpperCase();

    c.textAlign = "center";
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.font = "600 26px Orbitron, sans-serif";
    c.fillText(`REGISTERED: ${regDate}  •  ICT MUMBAI`, 540, 1618);

    c.fillStyle = "#00f3ff";
    c.font = "600 26px Inter, sans-serif";
    c.fillText("Share on your Story & tag @vortex_ict", 540, 1676);

    c.fillStyle = "rgba(255, 217, 61, 0.85)";
    c.font = "700 21px Orbitron, sans-serif";
    c.fillText("SOCIAL STORY CARD ONLY  •  NOT VALID FOR EVENT ENTRY", 540, 1736);

    const safeFile = name.replace(/[^a-zA-Z0-9]/g, "_") || "Participant";
    const link = document.createElement("a");
    link.download = `Vortex14_Story_${safeFile}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
}

function showVortexModal({
    type = "warning",
    title,
    message,
    ticketHTML = "",
    secondaryBtnText = "",
    onSecondaryClick = null,
    btnText = "Continue",
    onConfirm
}) {
    let overlay = document.getElementById("vortexModalOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "vortexModalOverlay";
        overlay.className = "vortex-modal-overlay";
        document.body.appendChild(overlay);
    }

    const icons = {
        success: "fa-solid fa-circle-check",
        error: "fa-solid fa-circle-xmark",
        warning: "fa-solid fa-triangle-exclamation"
    };

    const secondaryBtnHTML = secondaryBtnText
        ? `<button type="button" class="vortex-modal-secondary-btn" id="vortexModalSecondaryBtn"><i class="fa-solid fa-download"></i> ${secondaryBtnText}</button>`
        : "";

    overlay.innerHTML = `
        <div class="vortex-modal-card">
            <div class="vortex-modal-icon ${type}">
                <i class="${icons[type] || icons.warning}"></i>
            </div>
            <h3 class="vortex-modal-title">${title}</h3>
            <p class="vortex-modal-msg">${message}</p>
            ${ticketHTML}
            ${secondaryBtnHTML}
            <button type="button" class="vortex-modal-btn" id="vortexModalBtn">${btnText}</button>
        </div>
    `;

    requestAnimationFrame(() => overlay.classList.add("active"));

    if (secondaryBtnText && onSecondaryClick) {
        const secBtn = document.getElementById("vortexModalSecondaryBtn");
        if (secBtn) secBtn.onclick = () => onSecondaryClick(secBtn);
    }

    document.getElementById("vortexModalBtn").onclick = () => {
        overlay.classList.remove("active");
        if (onConfirm) setTimeout(onConfirm, 250);
    };
}

function updateProgressModal(percent, statusMsg) {
    let overlay = document.getElementById("vortexModalOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "vortexModalOverlay";
        overlay.className = "vortex-modal-overlay";
        document.body.appendChild(overlay);
    }

    if (!document.getElementById("vortexProgressFill")) {
        overlay.innerHTML = `
            <div class="vortex-modal-card">
                <div class="vortex-modal-icon warning">
                    <i class="fa-solid fa-cloud-arrow-up fa-bounce"></i>
                </div>
                <h3 class="vortex-modal-title">Submitting Registration</h3>
                <p class="vortex-modal-msg" id="vortexProgressText">${statusMsg}</p>
                <div class="vortex-progress-track">
                    <div class="vortex-progress-fill" id="vortexProgressFill"></div>
                </div>
                <div class="vortex-progress-percent" id="vortexProgressPercent">${percent}%</div>
            </div>
        `;
        requestAnimationFrame(() => overlay.classList.add("active"));
    }

    requestAnimationFrame(() => {
        const fill = document.getElementById("vortexProgressFill");
        const text = document.getElementById("vortexProgressText");
        const pct = document.getElementById("vortexProgressPercent");
        if (fill) fill.style.width = `${percent}%`;
        if (text) text.textContent = statusMsg;
        if (pct) pct.textContent = `${percent}%`;
    });
}

// =========================================
// 1. THEME INITIALIZATION
// =========================================
const themeBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const htmlElement = document.documentElement;

let savedTheme = localStorage.getItem("vortex_theme") || "dark";
htmlElement.setAttribute("data-theme", savedTheme);
if (themeIcon) themeIcon.className = savedTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";

themeBtn?.addEventListener("click", () => {
    const currentTheme = htmlElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    htmlElement.setAttribute("data-theme", newTheme);
    if (themeIcon) themeIcon.className = newTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    localStorage.setItem("vortex_theme", newTheme);
});

// =========================================
// 2. MATH & CART LOADING
// =========================================
const parsePrice = (price) => {
    if (typeof price === "number") return price;
    if (!price) return 0;
    return Number(String(price).replace(/[^0-9.]/g, '')) || 0;
};

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

let cart = [];
try { cart = JSON.parse(localStorage.getItem("vortex_cart") || "[]"); } catch { cart = []; }

cart = cart.map((item) => {
    const eventRecord = eventsData.find((e) => e.id === item.id);
    return {
        ...item,
        price: eventRecord ? parsePrice(eventRecord.price) : 0,
        originalPrice: eventRecord && eventRecord.originalPrice ? parsePrice(eventRecord.originalPrice) : 0
    };
});

// =========================================
// 3. DISCOUNT MATH
// =========================================
const SR_IDP_IDS = ["sridp", "sridpmultistatements"];

const getCartBilling = () => {
    const eligibleItems = cart.filter((item) => !SR_IDP_IDS.includes(item.id));
    const ineligibleItems = cart.filter((item) => SR_IDP_IDS.includes(item.id));

    const counts = { general: 0, prodigy: 0, pharma: 0 };
    eligibleItems.forEach((item) => { if (Object.hasOwn(counts, item.category)) counts[item.category]++; });

    let completedSeries = 0;
    if (counts.general === 5) completedSeries++;
    if (counts.prodigy === 5) completedSeries++;
    if (counts.pharma === 5) completedSeries++;

    let discountPercent = 0;
    if (completedSeries === 3) discountPercent = 0.70;
    else if (completedSeries === 2) discountPercent = 0.65;
    else if (completedSeries === 1) discountPercent = 0.60;
    else if (eligibleItems.length >= 5) discountPercent = 0.50;
    else if (eligibleItems.length >= 3) discountPercent = 0.30;

    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const eligibleSubtotal = eligibleItems.reduce((sum, item) => sum + item.price, 0);
    const excludedSubtotal = ineligibleItems.reduce((sum, item) => sum + item.price, 0);
    const discount = eligibleSubtotal * discountPercent;
    const total = eligibleSubtotal - discount + excludedSubtotal;

    return { subtotal, discount, total, discountPercent };
};

// =========================================
// 4. RENDER ORDER SUMMARY & REMOVE BTNS
// =========================================
const renderOrder = () => {
    const list = document.getElementById("checkoutEventList");
    if (!list) return;
    list.replaceChildren();

    cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "checkout-event-row";

        const details = document.createElement("div");
        details.className = "checkout-event-details";

        const name = document.createElement("strong");
        name.textContent = item.name;

        const category = document.createElement("span");
        category.textContent = `${item.category} Series`;
        details.append(name, category);

        const rightSide = document.createElement("div");
        rightSide.style.display = "flex";
        rightSide.style.alignItems = "center";
        rightSide.style.gap = "1.2rem";
        rightSide.style.flexShrink = "0";

        const price = document.createElement("strong");
        price.style.fontFamily = "'Orbitron', sans-serif";
        if (item.originalPrice && item.originalPrice > item.price) {
            price.innerHTML = `<del class="old-price" style="margin-right:6px;">${formatINR(item.originalPrice)}</del>${formatINR(item.price)}`;
        } else {
            price.textContent = formatINR(item.price);
        }

        const removeBtn = document.createElement("button");
        removeBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
        removeBtn.style.background = "none";
        removeBtn.style.border = "none";
        removeBtn.style.color = "#ff4757";
        removeBtn.style.fontSize = "1.2rem";
        removeBtn.style.cursor = "pointer";
        removeBtn.style.padding = "5px";
        removeBtn.style.transition = "transform 0.2s, color 0.2s";
        removeBtn.setAttribute("aria-label", `Remove ${item.name}`);

        removeBtn.addEventListener("mouseenter", () => {
            removeBtn.style.transform = "scale(1.15)";
            removeBtn.style.color = "#ff6b81";
        });
        removeBtn.addEventListener("mouseleave", () => {
            removeBtn.style.transform = "scale(1)";
            removeBtn.style.color = "#ff4757";
        });

        removeBtn.addEventListener("click", () => {
            cart = cart.filter((cItem) => cItem.id !== item.id);
            localStorage.setItem("vortex_cart", JSON.stringify(cart));

            if (cart.length === 0) {
                renderOrder();
                showVortexModal({
                    type: "warning",
                    title: "Your Cart is Empty",
                    message: "You removed the last event from your cart. Returning to events.",
                    btnText: "Browse Events",
                    onConfirm: () => { window.location.href = "index.html#events"; }
                });
            } else {
                renderOrder();
            }
        });

        rightSide.append(price, removeBtn);
        row.append(details, rightSide);
        list.appendChild(row);
    });

    const billing = getCartBilling();
    document.getElementById("checkoutSubtotal").textContent = formatINR(billing.subtotal);
    document.getElementById("checkoutDiscountLabel").textContent = `Discount (${Math.round(billing.discountPercent * 100)}%)`;
    document.getElementById("checkoutDiscount").textContent = `-${formatINR(billing.discount)}`;
    document.getElementById("checkoutTotal").textContent = formatINR(billing.total);
};

// Initial Check & Render
if (cart.length === 0) {
    showVortexModal({
        type: "warning",
        title: "Your Cart is Empty",
        message: "Add at least one event to your cart before proceeding to checkout.",
        btnText: "Browse Events",
        onConfirm: () => { window.location.href = "index.html#events"; }
    });
} else {
    renderOrder();
}

// =========================================
// 5. PLAYABLE SLINGSHOT UPLOAD & PHYSICS ENGINE
// =========================================
const paymentProofInput = document.getElementById("paymentProof");
const fileUploadName = document.getElementById("fileUploadName");
const hoopStage = document.getElementById("hoopStage");
const hoopCanvas = document.getElementById("hoopCanvas");
const hoopUploadBadge = document.getElementById("hoopUploadBadge");
const hoopChangeBtn = document.getElementById("hoopChangeBtn");
const hoopAimHint = document.getElementById("hoopAimHint");
const slingshotCard = document.getElementById("slingshotCard");

const ctx = hoopCanvas?.getContext("2d");
const GRAVITY = 0.44;
const LAUNCH_POWER = 0.265;
const MAX_PULL = 72;
const RIM_Y = 70;
const RIM_HALF_WIDTH = 35;

const MISS_MESSAGES = [
    "Airball! Give it another shot.",
    "Brick! The rim felt that one — try again.",
    "So close! Pull a little higher and shoot again.",
    "Rim said no. Shooters shoot — run it back!",
    "Off the glass! Adjust your arc and try again."
];
let lastMissIndex = -1;

let selectedFile = null;
let shotsScored = 0;
let stageW = 0;
let stageH = 0;
let anchorX = 160;
let anchorY = 212;

let isDragging = false;
let isFlying = false;
let activePointerId = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

let ball = { x: 160, y: 212, vx: 0, vy: 0, rot: 0, vrot: 0, scoredThisShot: false };
let particles = [];
let rafId = null;
let lastFrameTime = 0;

const renderCardTransform = (scale = 1) => {
    if (!slingshotCard) return;
    slingshotCard.style.transform = `translate3d(${ball.x}px, ${ball.y}px, 0) rotate(${ball.rot}deg) scale(${scale})`;
};

const resetBallToPad = () => {
    isFlying = false;
    isDragging = false;
    ball.x = anchorX;
    ball.y = anchorY;
    ball.vx = 0;
    ball.vy = 0;
    ball.rot = 0;
    ball.vrot = 0;
    ball.scoredThisShot = false;
    if (slingshotCard) {
        slingshotCard.style.opacity = "1";
        slingshotCard.style.zIndex = "5";
        slingshotCard.classList.remove("grabbing");
    }
    hoopStage?.classList.remove("is-dragging", "is-flying");
    renderCardTransform(1);
};

const resizeHoopCanvas = (force = false) => {
    if (!hoopStage || !hoopCanvas) return;

    hoopCanvas.style.position = "absolute";
    hoopCanvas.style.inset = "0";
    hoopCanvas.style.width = "100%";
    hoopCanvas.style.height = "100%";

    const rect = hoopStage.getBoundingClientRect();
    const newW = Math.min(Math.max(Math.round(rect.width) || 320, 200), 900);
    const newH = Math.min(Math.max(Math.round(rect.height) || 280, 200), 400);

    if (!force && newW === stageW && newH === stageH) return;

    stageW = newW;
    stageH = newH;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    hoopCanvas.width = Math.round(stageW * dpr);
    hoopCanvas.height = Math.round(stageH * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    anchorX = stageW / 2;
    anchorY = stageH - 68;

    if (!isDragging && !isFlying) {
        resetBallToPad();
    }
};

const spawnConfetti = (x, y) => {
    const colors = ["#00f3ff", "#bd00ff", "#00ff88", "#ffd93d"];
    for (let i = 0; i < 24; i++) {
        const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.4;
        const speed = 2.2 + Math.random() * 4.5;
        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            size: 2.5 + Math.random() * 3,
            color: colors[i % colors.length],
            life: 1
        });
    }
};

const drawCanvasEffects = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, stageW, stageH);

    if (isDragging) {
        const dx = ball.x - anchorX;
        const dy = ball.y - anchorY;
        const pullMag = Math.hypot(dx, dy);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.lineTo(ball.x, ball.y);
        ctx.strokeStyle = "rgba(189, 0, 255, 0.65)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(anchorX, anchorY, 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 243, 255, 0.7)";
        ctx.fill();

        if (pullMag > 10) {
            let px = ball.x;
            let py = ball.y;
            let pvx = -dx * LAUNCH_POWER;
            let pvy = -dy * LAUNCH_POWER;

            for (let i = 0; i < 14; i++) {
                const stepDt = 1.65;
                pvy += GRAVITY * stepDt;
                px += pvx * stepDt;
                py += pvy * stepDt;

                const alpha = Math.max(0.12, 1 - i / 14);
                const radius = Math.max(1.8, 4.2 - i * 0.18);
                ctx.beginPath();
                ctx.arc(px, py, radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 243, 255, ${alpha})`;
                ctx.fill();
            }
        }
        ctx.restore();
    }

    if (particles.length > 0) {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.vy += 0.14;
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.025;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
};

const collideWithRimPost = (postX, postY) => {
    const dx = ball.x - postX;
    const dy = ball.y - postY;
    const dist = Math.hypot(dx, dy);
    const minDist = 17;
    if (dist > 0 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = postX + nx * minDist;
        ball.y = postY + ny * minDist;

        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
            ball.vx = (ball.vx - 2 * dot * nx) * 0.62;
            ball.vy = (ball.vy - 2 * dot * ny) * 0.62;
            ball.vrot = (Math.random() - 0.5) * 14;
        }
    }
};

const triggerSwish = () => {
    shotsScored++;
    if (hoopStage) {
        hoopStage.classList.remove("swish");
        void hoopStage.offsetWidth;
        hoopStage.classList.add("swish");
    }
    if (hoopUploadBadge) {
        hoopUploadBadge.textContent = shotsScored > 1 ? `Swish! x${shotsScored}` : "Swish! 1";
        hoopUploadBadge.classList.remove("attached");
        hoopUploadBadge.classList.add("scored");
    }
    if (fileUploadName && selectedFile) {
        fileUploadName.textContent = `Swish! Ready to submit: ${selectedFile.name}`;
    }
    if (hoopAimHint) {
        hoopAimHint.textContent = "Nice shot! Pull again for fun or hit Submit below.";
    }
    spawnConfetti(anchorX, RIM_Y + 14);
};

const stepAnimation = (timestamp) => {
    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = Math.max(0.1, Math.min((timestamp - lastFrameTime) / 16.667, 2));
    lastFrameTime = timestamp;

    if (isFlying) {
        const prevY = ball.y;

        ball.vy += GRAVITY * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.rot += ball.vrot * dt;

        if (slingshotCard) {
            slingshotCard.style.zIndex = ball.vy < 0 ? "5" : "3";
        }

        if (ball.x < 22) {
            ball.x = 22;
            ball.vx = Math.abs(ball.vx) * 0.65;
        } else if (ball.x > stageW - 22) {
            ball.x = stageW - 22;
            ball.vx = -Math.abs(ball.vx) * 0.65;
        }

        const rimLeft = anchorX - RIM_HALF_WIDTH;
        const rimRight = anchorX + RIM_HALF_WIDTH;

        if (ball.vy > -2) {
            collideWithRimPost(rimLeft, RIM_Y);
            collideWithRimPost(rimRight, RIM_Y);
        }

        if (
            !ball.scoredThisShot &&
            ball.vy > 0 &&
            prevY <= RIM_Y + 4 &&
            ball.y > RIM_Y + 4 &&
            ball.x > rimLeft + 5 &&
            ball.x < rimRight - 5
        ) {
            ball.scoredThisShot = true;
            ball.vx *= 0.35;
            ball.vy *= 0.65;
            triggerSwish();
        }

        let scale = 1;
        if (ball.scoredThisShot && ball.y > RIM_Y) {
            scale = Math.max(0.55, 1 - (ball.y - RIM_Y) / 150);
            if (slingshotCard) {
                slingshotCard.style.opacity = String(Math.max(0, 1 - (ball.y - (RIM_Y + 28)) / 70));
            }
        }

        renderCardTransform(scale);

        const finishedSwish = ball.scoredThisShot && ball.y > RIM_Y + 95;
        const missedBottom = !ball.scoredThisShot && ball.y > stageH + 45;
        if (finishedSwish || missedBottom) {
            isFlying = false;
            if (missedBottom && hoopAimHint) {
                let nextIndex;
                do {
                    nextIndex = Math.floor(Math.random() * MISS_MESSAGES.length);
                } while (nextIndex === lastMissIndex && MISS_MESSAGES.length > 1);
                lastMissIndex = nextIndex;
                hoopAimHint.textContent = MISS_MESSAGES[nextIndex];
            }
            setTimeout(() => {
                if (selectedFile && !isDragging && !isFlying) {
                    resetBallToPad();
                }
            }, 320);
        }
    }

    drawCanvasEffects();

    if (isDragging || isFlying || particles.length > 0) {
        rafId = requestAnimationFrame(stepAnimation);
    } else {
        rafId = null;
        lastFrameTime = 0;
    }
};

const ensureLoopRunning = () => {
    if (!rafId) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(stepAnimation);
    }
};

const handleFileSelected = (file) => {
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"];
    if (file.type && !validTypes.includes(file.type)) {
        showVortexModal({
            type: "warning",
            title: "Unsupported File Type",
            message: "Please upload a PNG, JPG, WEBP image, or a PDF receipt.",
            btnText: "Okay"
        });
        return;
    }

    if (file.size > 3 * 1024 * 1024) {
        showVortexModal({
            type: "warning",
            title: "File Too Large",
            message: "Please upload an image or PDF smaller than 3 MB.",
            btnText: "Okay"
        });
        if (paymentProofInput) paymentProofInput.value = "";
        return;
    }

    selectedFile = file;
    shotsScored = 0;
    lastMissIndex = -1;

    if (paymentProofInput && (!paymentProofInput.files || paymentProofInput.files[0] !== file)) {
        try {
            const dt = new DataTransfer();
            dt.items.add(file);
            paymentProofInput.files = dt.files;
        } catch (err) {}
    }

    const ext = (file.name.split(".").pop() || "FILE").toUpperCase().slice(0, 4);
    if (slingshotCard) slingshotCard.setAttribute("data-ext", ext);

    hoopStage?.classList.add("has-file");
    if (hoopChangeBtn) hoopChangeBtn.style.display = "inline-block";
    if (hoopUploadBadge) {
        hoopUploadBadge.textContent = "Attached • Shoot!";
        hoopUploadBadge.classList.remove("scored");
        hoopUploadBadge.classList.add("attached");
    }
    if (hoopAimHint) {
        hoopAimHint.textContent = "Pull the receipt card down & release to shoot!";
    }
    if (fileUploadName) {
        fileUploadName.textContent = `Attached: ${file.name} — drag the card to take the shot!`;
    }

    resizeHoopCanvas(true);
    resetBallToPad();
};

paymentProofInput?.addEventListener("click", (e) => {
    e.stopPropagation();
});

hoopStage?.addEventListener("click", (e) => {
    if (selectedFile) return;
    if (e.target === hoopChangeBtn || e.target === paymentProofInput) return;
    paymentProofInput?.click();
});

hoopChangeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    paymentProofInput?.click();
});

paymentProofInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
});

["dragenter", "dragover"].forEach((evt) => {
    hoopStage?.addEventListener(evt, (e) => {
        e.preventDefault();
        hoopStage.classList.add("drag-over");
    });
});

hoopStage?.addEventListener("dragleave", () => {
    hoopStage.classList.remove("drag-over");
});

hoopStage?.addEventListener("drop", (e) => {
    e.preventDefault();
    hoopStage.classList.remove("drag-over");
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) handleFileSelected(droppedFile);
});

slingshotCard?.addEventListener("pointerdown", (e) => {
    if (!selectedFile || isFlying) return;
    e.preventDefault();
    e.stopPropagation();

    resizeHoopCanvas();
    isDragging = true;
    activePointerId = e.pointerId;
    try {
        slingshotCard.setPointerCapture?.(e.pointerId);
    } catch (err) {}
    slingshotCard.classList.add("grabbing");
    hoopStage?.classList.add("is-dragging");

    const rect = hoopStage.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const pointerY = e.clientY - rect.top;
    dragOffsetX = ball.x - pointerX;
    dragOffsetY = ball.y - pointerY;

    ensureLoopRunning();
});

const onSlingshotMove = (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    e.preventDefault();

    const rect = hoopStage.getBoundingClientRect();
    let dx = (e.clientX - rect.left + dragOffsetX) - anchorX;
    let dy = (e.clientY - rect.top + dragOffsetY) - anchorY;

    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
        dx = (dx / dist) * MAX_PULL;
        dy = (dy / dist) * MAX_PULL;
    }

    dy = Math.max(-24, Math.min(64, dy));

    ball.x = anchorX + dx;
    ball.y = anchorY + dy;
    ball.rot = -dx * 0.35;
    renderCardTransform(1.04);
};

const onSlingshotRelease = (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
    slingshotCard?.classList.remove("grabbing");
    hoopStage?.classList.remove("is-dragging");

    const dx = ball.x - anchorX;
    const dy = ball.y - anchorY;
    const pullMag = Math.hypot(dx, dy);

    if (pullMag < 12) {
        resetBallToPad();
        drawCanvasEffects();
        return;
    }

    ball.vx = -dx * LAUNCH_POWER;
    ball.vy = -dy * LAUNCH_POWER;
    ball.vrot = -dx * 0.14;
    ball.scoredThisShot = false;
    isFlying = true;
    hoopStage?.classList.add("is-flying");
    ensureLoopRunning();
};

slingshotCard?.addEventListener("pointermove", onSlingshotMove);
slingshotCard?.addEventListener("pointerup", onSlingshotRelease);
slingshotCard?.addEventListener("pointercancel", onSlingshotRelease);

let resizeTimer = null;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resizeHoopCanvas(false), 150);
});
resizeHoopCanvas(true);

const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
});

// =========================================
// 6. FORM CACHE SYSTEM (AUTO-SAVE & RESTORE)
// =========================================
const collegeSelect = document.getElementById("collegeSelect");
const checkoutForm = document.getElementById("checkoutForm");

const saveFormDraft = () => {
    try {
        const draft = {
            fullName: document.getElementById("fullName")?.value || "",
            phone: document.getElementById("phone")?.value || "",
            email: document.getElementById("email")?.value || "",
            collegeSelect: collegeSelect?.value || "",
            yearSelect: document.getElementById("yearSelect")?.value || "",
            collegeId: document.getElementById("collegeId")?.value || "",
            referralCode: document.getElementById("referralCode")?.value || "",
            transactionId: document.getElementById("transactionId")?.value || "",
            termsConsent: document.getElementById("termsConsent")?.checked || false
        };
        sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {}
};

const restoreFormDraft = () => {
    try {
        const saved = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
        if (!saved) return;
        const draft = JSON.parse(saved);

        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el && typeof val === "string") el.value = val;
        };

        setVal("fullName", draft.fullName);
        setVal("phone", draft.phone);
        setVal("email", draft.email);
        setVal("collegeSelect", draft.collegeSelect);
        setVal("yearSelect", draft.yearSelect);
        setVal("collegeId", draft.collegeId);
        setVal("referralCode", draft.referralCode);
        setVal("transactionId", draft.transactionId);

        const termsEl = document.getElementById("termsConsent");
        if (termsEl && typeof draft.termsConsent === "boolean") {
            termsEl.checked = draft.termsConsent;
        }
    } catch (e) {}
};

if (checkoutForm) {
    checkoutForm.addEventListener("input", saveFormDraft);
    checkoutForm.addEventListener("change", saveFormDraft);
    restoreFormDraft();
}

// =========================================
// 7. SECURE BACKEND SUBMISSION
// =========================================
if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const file = selectedFile || paymentProofInput?.files?.[0];
        if (!file) {
            showVortexModal({
                type: "warning",
                title: "Payment Proof Required",
                message: "Please upload your payment screenshot or PDF receipt.",
                btnText: "Okay"
            });
            return;
        }

        if (typeof grecaptcha === "undefined") {
            showVortexModal({
                type: "warning",
                title: "Security Check Unavailable",
                message: "Google reCAPTCHA failed to load. Please disable adblockers or refresh the page.",
                btnText: "Okay"
            });
            return;
        }

        const rawName = document.getElementById("fullName").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const finalCollege = collegeSelect ? collegeSelect.value.trim() : "";
        const referralCode = (document.getElementById("referralCode")?.value || "").trim().toUpperCase();
        const transactionId = document.getElementById("transactionId").value.trim();
        const billing = getCartBilling();
        const eventNames = cart.map((item) => item.name);

        // Build clean, unique filename: FullName_Phone_UTR.ext
        const safeName = rawName.replace(/[^a-zA-Z0-9]/g, "_");
        const safeUTR = transactionId.replace(/[^a-zA-Z0-9]/g, "");
        const ext = file.name.split(".").pop().toLowerCase();
        const customFileName = `${safeName}_${phone}_${safeUTR}.${ext}`;

        const proceedBtn = document.getElementById("proceedBtn");
        const originalText = proceedBtn.textContent;
        proceedBtn.textContent = "Submitting...";
        proceedBtn.disabled = true;

        try {
            updateProgressModal(25, "Preparing your payment proof...");
            const base64Data = await fileToBase64(file);

            updateProgressModal(55, "Verifying security check...");
            const captchaToken = await new Promise((resolve, reject) => {
                grecaptcha.ready(() => {
                    grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "register" })
                        .then(resolve)
                        .catch(reject);
                });
            });

            updateProgressModal(80, "Uploading proof & saving registration...");

            const participantData = {
                name: rawName,
                phone: phone,
                email: email,
                college: finalCollege,
                year: document.getElementById("yearSelect").value,
                collegeId: document.getElementById("collegeId").value.trim(),
                referralCode: referralCode,
                transactionId: transactionId,
                paymentProofName: customFileName,
                paymentProofMimeType: file.type,
                paymentProofBase64: base64Data,
                cart: cart,
                captchaToken: captchaToken
            };

            const response = await fetch("https://vortex-backend-six.vercel.app/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(participantData)
            });

            const result = await response.json();

            if (result.success) {
                updateProgressModal(100, "Registration complete!");
                localStorage.removeItem("vortex_cart");
                sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);

                setTimeout(() => {
                    const referralRow = referralCode
                        ? `<div class="vortex-ticket-row"><span>Referral Code</span><strong>${referralCode}</strong></div>`
                        : "";

                    showVortexModal({
                        type: "success",
                        title: "Registration Submitted!",
                        message: "Your payment proof has been uploaded. Our team will verify your payment shortly.",
                        ticketHTML: `
                            <div class="vortex-ticket-stub">
                                <div class="vortex-ticket-row"><span>Participant</span><strong>${rawName}</strong></div>
                                <div class="vortex-ticket-row"><span>Events</span><strong>${cart.length} Registered</strong></div>
                                <div class="vortex-ticket-row"><span>Amount Paid</span><strong style="color:var(--success-green)">${formatINR(billing.total)}</strong></div>
                                <div class="vortex-ticket-row"><span>UTR / Txn ID</span><strong>${transactionId}</strong></div>
                                ${referralRow}
                                <div class="vortex-ticket-row"><span>Saved File</span><strong>${customFileName}</strong></div>
                            </div>
                        `,
                        secondaryBtnText: "Download Story Card (IG Story)",
                        onSecondaryClick: (btn) => {
                            downloadVortexPass({
                                name: rawName,
                                college: finalCollege,
                                events: eventNames
                            });
                            btn.innerHTML = '<i class="fa-solid fa-check"></i> Story Card Downloaded!';
                        },
                        btnText: "Return to Home",
                        onConfirm: () => { window.location.href = "index.html"; }
                    });
                }, 400);
            } else {
                showVortexModal({
                    type: "error",
                    title: "Registration Error",
                    message: result.message || "Something went wrong saving your registration. Please try again.",
                    btnText: "Try Again"
                });
                proceedBtn.textContent = originalText;
                proceedBtn.disabled = false;
            }

        } catch (error) {
            console.error("Submission Error:", error);
            showVortexModal({
                type: "error",
                title: "Upload Failed",
                message: "Failed to upload payment proof or connect to server. Please check your internet and try again.",
                btnText: "Okay"
            });
            proceedBtn.textContent = originalText;
            proceedBtn.disabled = false;
        }
    });
}