// =========================================
// 1. GOOGLE APPS SCRIPT WEB APP URL
// =========================================
const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbyAyjCDBs-FWzvsGiQLYGbblnxGY0WCc4O0hTJrgQ-vZqwACcze54zuDCyOlsWN1UtK/exec";

// =========================================
// 2. CERTIFICATE TEMPLATES CONFIG
// Add Core Member & Winner templates here once ready
// =========================================
const CERT_TEMPLATES = {
  workshop: {
    label: "Workshop",
    ready: true,
    src: "./photos/Workshop_certificate.png",
    width: 2000,
    height: 1414,
    fields: [
      {
        key: "name",
        x: 1000,
        y: 755,
        maxWidth: 1150,
        fontSize: 115,
        minFontSize: 58,
        fontFamily: 'Pinyon Script',
        fontWeight: "400",
        color: "#1a1410",
        uppercase: false
      }
    ]
  },
  core: {
    label: "Core Member",
    ready: false, // Set to true once you upload the Core Member template
    src: "./photos/Core_certificate.png",
    width: 2000,
    height: 1414,
    fields: [
      {
        key: "name",
        x: 1000,
        y: 755,
        maxWidth: 1150,
        fontSize: 115,
        minFontSize: 58,
        fontFamily: "'Pinyon Script', cursive",
        fontWeight: "400",
        color: "#1a1410",
        uppercase: false
      }
    ]
  },
  winner: {
    label: "Winner",
    ready: false, // Set to true once you upload the Winner template
    src: "./photos/Winner_certificate.png",
    width: 2000,
    height: 1414,
    fields: [
      {
        key: "name",
        x: 1000,
        y: 755,
        maxWidth: 1150,
        fontSize: 115,
        minFontSize: 58,
        fontFamily: "'Pinyon Script', cursive",
        fontWeight: "400",
        color: "#1a1410",
        uppercase: false
      }
    ]
  }
};

// =========================================
// 3. THEME & MOBILE MENU
// =========================================
const themeBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const htmlEl = document.documentElement;

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("vortex_theme") || "dark"; } catch (e) {}
htmlEl.setAttribute("data-theme", savedTheme);
if (themeIcon) themeIcon.className = savedTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";

themeBtn?.addEventListener("click", () => {
  const newTheme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  htmlEl.setAttribute("data-theme", newTheme);
  if (themeIcon) themeIcon.className = newTheme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  try { localStorage.setItem("vortex_theme", newTheme); } catch (e) {}
});

const menuBtn = document.getElementById("menuToggleBtn");
const navLinksEl = document.querySelector(".nav-links");
const closeMenu = () => {
  menuBtn?.classList.remove("open");
  navLinksEl?.classList.remove("open");
  menuBtn?.setAttribute("aria-expanded", "false");
};

menuBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = navLinksEl?.classList.toggle("open");
  menuBtn.classList.toggle("open", Boolean(isOpen));
  menuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".navbar")) closeMenu();
});

// =========================================
// 4. CERTIFICATE RENDERER & DOWNLOADERS
// =========================================
const certForm = document.getElementById("certForm");
const certQueryInput = document.getElementById("certQuery");
const certTypeSelect = document.getElementById("certType");
const generateBtn = document.getElementById("generateCertBtn");
const certStatus = document.getElementById("certStatus");
const previewBox = document.getElementById("certPreviewBox");
const canvas = document.getElementById("certCanvas");
const ctx = canvas?.getContext("2d");
const downloadPngBtn = document.getElementById("downloadPngBtn");
const downloadPdfBtn = document.getElementById("downloadPdfBtn");

let currentCertMeta = { name: "Participant", type: "workshop" };

const setStatus = (msg, state = "info") => {
  if (!certStatus) return;
  certStatus.textContent = msg;
  certStatus.className = `cert-status ${state}`;
};

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load template image: ${src}`));
    img.src = src;
  });

async function renderCertificate(template, record) {
  if (!canvas || !ctx) return;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const img = await loadImage(template.src);
  canvas.width = template.width;
  canvas.height = template.height;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  template.fields.forEach((field) => {
    let text = String(record[field.key] || "").trim();
    if (!text) return;
    if (field.uppercase) text = text.toUpperCase();

    let size = field.fontSize;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = field.color;

    // Auto-shrink font size if a name is wider than the line
    do {
      ctx.font = `${field.fontWeight} ${size}px ${field.fontFamily}`;
      if (ctx.measureText(text).width <= field.maxWidth || size <= field.minFontSize) {
        break;
      }
      size -= 2;
    } while (size >= field.minFontSize);

    ctx.fillText(text, field.x, field.y);
  });

  currentCertMeta = {
    name: record.name || "Participant",
    type: template.label
  };

  previewBox?.classList.add("show");
  previewBox?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

certForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const query = certQueryInput?.value.trim();
  const type = certTypeSelect?.value;

  if (!query || !type) {
    setStatus("Please enter your name/email and select a certificate type.", "error");
    return;
  }

  const template = CERT_TEMPLATES[type];
  if (!template || !template.ready) {
    previewBox?.classList.remove("show");
    setStatus(`${template?.label || "This"} certificates will be released soon!`, "info");
    return;
  }

  if (!SHEET_API_URL || SHEET_API_URL.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")) {
    setStatus("Certificate sheet URL is not configured yet.", "error");
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "Verifying...";
  previewBox?.classList.remove("show");
  setStatus("Checking records...", "info");

  try {
    const url = `${SHEET_API_URL}?type=${encodeURIComponent(type)}&query=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data.found) {
      setStatus(data.message || "No matching record found.", "error");
      return;
    }

    setStatus("Record verified! Rendering your certificate...", "info");
    await renderCertificate(template, data);
    setStatus(`Certificate ready for ${data.name}!`, "success");
  } catch (err) {
    console.error("Certificate lookup error:", err);
    setStatus("Could not verify your certificate right now. Please try again.", "error");
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "Generate Certificate";
  }
});

downloadPngBtn?.addEventListener("click", () => {
  if (!canvas) return;
  const safeName = currentCertMeta.name.replace(/[^a-zA-Z0-9]/g, "_");
  const safeType = currentCertMeta.type.replace(/[^a-zA-Z0-9]/g, "_");
  const link = document.createElement("a");
  link.download = `Vortex14_${safeType}_Certificate_${safeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
});

downloadPdfBtn?.addEventListener("click", () => {
  if (!canvas || !window.jspdf) {
    setStatus("PDF library still loading—try again in a second or download PNG.", "error");
    return;
  }
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "px",
    format: [canvas.width, canvas.height]
  });
  const imgData = canvas.toDataURL("image/jpeg", 0.96);
  pdf.addImage(imgData, "JPEG", 0, 0, canvas.width, canvas.height);

  const safeName = currentCertMeta.name.replace(/[^a-zA-Z0-9]/g, "_");
  const safeType = currentCertMeta.type.replace(/[^a-zA-Z0-9]/g, "_");
  pdf.save(`Vortex14_${safeType}_Certificate_${safeName}.pdf`);
});