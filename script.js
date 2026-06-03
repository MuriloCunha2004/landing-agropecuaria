const WHATSAPP_NUMBER = "5554996802274";
const DEFAULT_MESSAGE = "Olá! Vim pelo site da Verdes Campos e gostaria de atendimento.";

// Altere os formatos, nomes das redes sociais e textos da propaganda nestas listas.
const SOCIAL_FORMATS = {
  "instagram-feed": { label: "Instagram Feed", width: 1080, height: 1080 },
  "instagram-stories": { label: "Instagram Stories", width: 1080, height: 1920 },
  facebook: { label: "Facebook", width: 1200, height: 630 },
  "whatsapp-status": { label: "WhatsApp Status", width: 1080, height: 1920 },
  tiktok: { label: "TikTok", width: 1080, height: 1920 }
};

const AD_COLORS = {
  darkGreen: "#183b26",
  mediumGreen: "#2f6b45",
  lightGreen: "#8cc63e",
  yellow: "#ffc73c",
  orange: "#f59f2f",
  cream: "#fffaf1",
  white: "#ffffff",
  ink: "#1d2b20"
};

const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("[data-menu]");
const whatsappLinks = document.querySelectorAll("[data-whatsapp-link]");
const contactForm = document.querySelector("#contactForm");
const adForm = document.querySelector("#adForm");
const adPreview = document.querySelector("#adPreview");
const adCanvas = document.querySelector("#adCanvas");
const adMessage = document.querySelector("#adMessage");
const previewSize = document.querySelector("#previewSize");
const downloadAdButton = document.querySelector("#downloadAd");
const generateAdButton = adForm.querySelector("button[type='submit']");

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

whatsappLinks.forEach((link) => {
  link.href = buildWhatsAppUrl(DEFAULT_MESSAGE);
});

menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = formData.get("name");
  const phone = formData.get("phone");
  const message = formData.get("message");

  const whatsappMessage = [
    "Olá! Vim pelo site da Verdes Campos.",
    `Nome: ${name}`,
    `Telefone: ${phone}`,
    `Mensagem: ${message}`
  ].join("\n");

  window.open(buildWhatsAppUrl(whatsappMessage), "_blank", "noopener");
  contactForm.reset();
});

function wrapCanvasText(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;
    if (context.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  });

  if (line) {
    lines.push(line);
  }

  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    visibleLines[maxLines - 1] = `${visibleLines[maxLines - 1].replace(/\W+$/, "")}...`;
  }

  visibleLines.forEach((lineText, index) => {
    context.fillText(lineText, x, y + index * lineHeight);
  });

  return visibleLines.length * lineHeight;
}

function drawLeaf(context, x, y, width, height, color) {
  context.save();
  context.translate(x, y);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, height * 0.5);
  context.bezierCurveTo(width * 0.35, -height * 0.35, width * 0.95, 0, width, height * 0.5);
  context.bezierCurveTo(width * 0.65, height * 1.25, width * 0.15, height, 0, height * 0.5);
  context.fill();
  context.restore();
}

function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getAdTheme(product, notes) {
  const text = normalizeText(`${product} ${notes}`);

  if (product === "Ração") {
    if (text.includes("gato")) return { label: "Ração", visual: "cat", badge: "Nutrição completa" };
    if (text.includes("gado") || text.includes("bovino") || text.includes("vaca")) return { label: "Ração", visual: "cow", badge: "Força para o rebanho" };
    return { label: "Ração", visual: "dog", badge: "Sabor e energia" };
  }

  if (product === "Medicamento veterinário") {
    return { label: "Medicamento veterinário", visual: "vet", badge: "Cuidado animal" };
  }

  if (product === "Ferramenta rural") {
    return { label: "Ferramenta rural", visual: "tools", badge: "Trabalho pesado" };
  }

  if (product === "Sementes") {
    return { label: "Sementes", visual: "seeds", badge: "Plantio de qualidade" };
  }

  if (product === "Adubo") {
    return { label: "Adubo", visual: "fertilizer", badge: "Solo mais forte" };
  }

  return { label: "Produto personalizado", visual: "rural", badge: "Oferta especial" };
}

function drawRoundedPanel(context, x, y, width, height, radius, fill, shadow = true) {
  context.save();
  if (shadow) {
    context.shadowColor = "rgba(0, 0, 0, 0.22)";
    context.shadowBlur = 34;
    context.shadowOffsetY = 18;
  }
  context.fillStyle = fill;
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
  context.restore();
}

function drawBadge(context, text, x, y, scale, fill = AD_COLORS.yellow, color = AD_COLORS.darkGreen) {
  const width = Math.max(250 * scale, context.measureText(text).width + 58 * scale);
  const height = 58 * scale;
  drawRoundedPanel(context, x, y, width, height, 29 * scale, fill, false);
  context.fillStyle = color;
  context.font = `900 ${24 * scale}px Arial`;
  context.textAlign = "center";
  context.fillText(text.toUpperCase(), x + width / 2, y + height * 0.64);
  context.textAlign = "left";
}

function drawImageCover(context, image, x, y, width, height) {
  const imageRatio = image.width / image.height;
  const frameRatio = width / height;
  let sourceWidth = image.width;
  let sourceHeight = image.height;
  let sourceX = 0;
  let sourceY = 0;

  if (imageRatio > frameRatio) {
    sourceWidth = image.height * frameRatio;
    sourceX = (image.width - sourceWidth) / 2;
  } else {
    sourceHeight = image.width / frameRatio;
    sourceY = (image.height - sourceHeight) / 2;
  }

  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function requestAIImage(product, notes, socialKey) {
  const format = SOCIAL_FORMATS[socialKey];
  const response = await fetch("/api/generate-ad", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      product,
      notes,
      socialLabel: format.label,
      width: format.width,
      height: format.height
    })
  });

  const data = await response.json();

  if (!response.ok || !data.imageBase64) {
    throw new Error(data.error || "A API de imagem ainda não está configurada.");
  }

  return `data:image/png;base64,${data.imageBase64}`;
}

async function drawAIAdArt(product, notes, socialKey, imageSrc) {
  const format = SOCIAL_FORMATS[socialKey];
  const context = adCanvas.getContext("2d");
  const image = await loadImage(imageSrc);
  const isVertical = format.height > format.width;
  const scale = format.width / 1080;
  const padding = isVertical ? 82 * scale : 58 * scale;

  adCanvas.width = format.width;
  adCanvas.height = format.height;
  context.clearRect(0, 0, format.width, format.height);
  drawImageCover(context, image, 0, 0, format.width, format.height);

  const topGradient = context.createLinearGradient(0, 0, 0, format.height);
  topGradient.addColorStop(0, "rgba(24, 59, 38, 0.74)");
  topGradient.addColorStop(0.42, "rgba(24, 59, 38, 0.20)");
  topGradient.addColorStop(1, "rgba(24, 59, 38, 0.88)");
  context.fillStyle = topGradient;
  context.fillRect(0, 0, format.width, format.height);

  drawBadge(context, "Oferta Verdes Campos", padding, padding, scale);

  context.fillStyle = AD_COLORS.white;
  context.font = `900 ${isVertical ? 76 * scale : 48 * scale}px Arial`;
  wrapCanvasText(context, product.toUpperCase(), padding, isVertical ? format.height - 520 * scale : format.height - 260 * scale, format.width - padding * 2, isVertical ? 86 * scale : 56 * scale, 2);

  context.fillStyle = AD_COLORS.cream;
  context.font = `700 ${isVertical ? 44 * scale : 28 * scale}px Arial`;
  wrapCanvasText(context, notes, padding, isVertical ? format.height - 340 * scale : format.height - 150 * scale, format.width - padding * 2, isVertical ? 58 * scale : 38 * scale, isVertical ? 3 : 2);

  const ctaHeight = isVertical ? 112 * scale : 70 * scale;
  const ctaY = format.height - padding - ctaHeight;
  drawRoundedPanel(context, padding, ctaY, format.width - padding * 2, ctaHeight, 18 * scale, AD_COLORS.yellow, false);
  context.fillStyle = AD_COLORS.darkGreen;
  context.textAlign = "center";
  context.font = `900 ${isVertical ? 42 * scale : 28 * scale}px Arial`;
  context.fillText("Peça agora pelo WhatsApp", format.width / 2, ctaY + ctaHeight * 0.64);
  context.textAlign = "left";

  context.fillStyle = "rgba(255, 255, 255, 0.9)";
  context.font = `800 ${isVertical ? 30 * scale : 22 * scale}px Arial`;
  context.fillText("Verdes Campos Agropecuária e Ferragem", padding, format.height - padding * 0.38);

  previewSize.textContent = `${format.label} - ${format.width}x${format.height}px`;
}

function drawFeedBag(context, x, y, scale, label) {
  drawRoundedPanel(context, x, y, 230 * scale, 310 * scale, 22 * scale, "#f7f1df");
  context.fillStyle = AD_COLORS.lightGreen;
  context.fillRect(x + 22 * scale, y + 62 * scale, 186 * scale, 88 * scale);
  context.fillStyle = AD_COLORS.darkGreen;
  context.font = `900 ${35 * scale}px Arial`;
  context.textAlign = "center";
  context.fillText(label, x + 115 * scale, y + 115 * scale);
  context.fillStyle = AD_COLORS.orange;
  context.beginPath();
  context.arc(x + 170 * scale, y + 218 * scale, 42 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = AD_COLORS.darkGreen;
  context.font = `800 ${22 * scale}px Arial`;
  context.fillText("20kg", x + 170 * scale, y + 226 * scale);
  context.textAlign = "left";
}

function drawDog(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawFeedBag(context, -160 * scale, 60 * scale, scale, "DOG");
  context.fillStyle = "#d88939";
  context.beginPath();
  context.ellipse(95 * scale, 170 * scale, 118 * scale, 78 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(190 * scale, 115 * scale, 58 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#6a351d";
  context.beginPath();
  context.ellipse(148 * scale, 112 * scale, 28 * scale, 54 * scale, -0.35, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fff6df";
  context.beginPath();
  context.arc(210 * scale, 128 * scale, 24 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#1a1a1a";
  context.beginPath();
  context.arc(210 * scale, 106 * scale, 6 * scale, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(231 * scale, 125 * scale, 8 * scale, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#6a351d";
  context.lineWidth = 12 * scale;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(3 * scale, 150 * scale);
  context.quadraticCurveTo(-76 * scale, 98 * scale, -88 * scale, 28 * scale);
  context.stroke();
  context.strokeStyle = "#7b421f";
  [48, 118].forEach((legX) => {
    context.beginPath();
    context.moveTo(legX * scale, 225 * scale);
    context.lineTo((legX - 8) * scale, 300 * scale);
    context.stroke();
  });
  context.restore();
}

function drawCat(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawFeedBag(context, -175 * scale, 72 * scale, scale, "CAT");
  context.fillStyle = "#f0b45c";
  context.beginPath();
  context.ellipse(82 * scale, 177 * scale, 105 * scale, 70 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(188 * scale, 120 * scale, 55 * scale, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(154 * scale, 82 * scale);
  context.lineTo(171 * scale, 22 * scale);
  context.lineTo(201 * scale, 82 * scale);
  context.fill();
  context.beginPath();
  context.moveTo(206 * scale, 82 * scale);
  context.lineTo(238 * scale, 25 * scale);
  context.lineTo(238 * scale, 98 * scale);
  context.fill();
  context.fillStyle = "#1a1a1a";
  context.beginPath();
  context.arc(174 * scale, 114 * scale, 6 * scale, 0, Math.PI * 2);
  context.arc(209 * scale, 114 * scale, 6 * scale, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#d88b32";
  context.lineWidth = 10 * scale;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(5 * scale, 164 * scale);
  context.quadraticCurveTo(-84 * scale, 80 * scale, -38 * scale, 36 * scale);
  context.stroke();
  context.restore();
}

function drawCow(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawFeedBag(context, -175 * scale, 65 * scale, scale, "BOV");
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.ellipse(95 * scale, 180 * scale, 134 * scale, 80 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#111111";
  context.beginPath();
  context.ellipse(44 * scale, 160 * scale, 36 * scale, 40 * scale, -0.35, 0, Math.PI * 2);
  context.ellipse(124 * scale, 195 * scale, 46 * scale, 42 * scale, 0.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(210 * scale, 130 * scale, 58 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#111111";
  context.beginPath();
  context.ellipse(190 * scale, 122 * scale, 20 * scale, 28 * scale, -0.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#f3a5a8";
  context.beginPath();
  context.ellipse(222 * scale, 153 * scale, 38 * scale, 24 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#111111";
  context.beginPath();
  context.arc(222 * scale, 127 * scale, 6 * scale, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#111111";
  context.lineWidth = 10 * scale;
  context.lineCap = "round";
  [46, 126, 174].forEach((legX) => {
    context.beginPath();
    context.moveTo(legX * scale, 236 * scale);
    context.lineTo((legX - 5) * scale, 308 * scale);
    context.stroke();
  });
  context.restore();
}

function drawVet(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawRoundedPanel(context, -178 * scale, 35 * scale, 356 * scale, 310 * scale, 28 * scale, "#e9f5e5");
  context.fillStyle = "#f1b787";
  context.beginPath();
  context.arc(0, 98 * scale, 54 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#5f3b24";
  context.beginPath();
  context.arc(0, 76 * scale, 56 * scale, Math.PI, 0);
  context.fill();
  context.fillStyle = "#ffffff";
  context.fillRect(-88 * scale, 152 * scale, 176 * scale, 170 * scale);
  context.fillStyle = AD_COLORS.mediumGreen;
  context.fillRect(-22 * scale, 152 * scale, 44 * scale, 170 * scale);
  context.strokeStyle = AD_COLORS.darkGreen;
  context.lineWidth = 10 * scale;
  context.beginPath();
  context.arc(0, 190 * scale, 52 * scale, 0, Math.PI);
  context.stroke();
  context.fillStyle = AD_COLORS.yellow;
  context.fillRect(78 * scale, 64 * scale, 88 * scale, 118 * scale);
  context.fillStyle = AD_COLORS.darkGreen;
  context.fillRect(108 * scale, 76 * scale, 28 * scale, 94 * scale);
  context.fillRect(92 * scale, 106 * scale, 60 * scale, 28 * scale);
  context.fillStyle = "#d88939";
  context.beginPath();
  context.ellipse(-118 * scale, 278 * scale, 62 * scale, 42 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawTools(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawRoundedPanel(context, -175 * scale, 35 * scale, 350 * scale, 315 * scale, 28 * scale, "#efe4ce");
  context.strokeStyle = "#7d4c28";
  context.lineWidth = 28 * scale;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-88 * scale, 278 * scale);
  context.lineTo(92 * scale, 98 * scale);
  context.stroke();
  context.strokeStyle = "#c7c7c7";
  context.lineWidth = 34 * scale;
  context.beginPath();
  context.moveTo(80 * scale, 74 * scale);
  context.lineTo(138 * scale, 132 * scale);
  context.stroke();
  context.strokeStyle = AD_COLORS.darkGreen;
  context.lineWidth = 22 * scale;
  context.beginPath();
  context.moveTo(-118 * scale, 86 * scale);
  context.quadraticCurveTo(-28 * scale, 72 * scale, -18 * scale, 180 * scale);
  context.stroke();
  context.fillStyle = "#b7b7b7";
  context.fillRect(-132 * scale, 74 * scale, 74 * scale, 38 * scale);
  context.restore();
}

function drawSeeds(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawRoundedPanel(context, -180 * scale, 42 * scale, 360 * scale, 310 * scale, 28 * scale, "#e8f1d2");
  context.fillStyle = "#8a5a2b";
  context.beginPath();
  context.ellipse(0, 292 * scale, 150 * scale, 32 * scale, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = AD_COLORS.mediumGreen;
  context.lineWidth = 14 * scale;
  context.lineCap = "round";
  [-74, 0, 72].forEach((stemX) => {
    context.beginPath();
    context.moveTo(stemX * scale, 286 * scale);
    context.quadraticCurveTo((stemX + 16) * scale, 210 * scale, stemX * scale, 132 * scale);
    context.stroke();
    drawLeaf(context, (stemX + 12) * scale, 166 * scale, 72 * scale, 42 * scale, AD_COLORS.lightGreen);
  });
  context.fillStyle = AD_COLORS.yellow;
  for (let i = 0; i < 24; i += 1) {
    const angle = (Math.PI * 2 * i) / 24;
    const sx = Math.cos(angle) * 108 * scale;
    const sy = 262 * scale + Math.sin(angle) * 22 * scale;
    context.beginPath();
    context.ellipse(sx, sy, 12 * scale, 7 * scale, angle, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawFertilizer(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawRoundedPanel(context, -180 * scale, 42 * scale, 360 * scale, 310 * scale, 28 * scale, "#e8f1d2");
  drawFeedBag(context, -120 * scale, 76 * scale, scale * 1.15, "NPK");
  context.strokeStyle = AD_COLORS.mediumGreen;
  context.lineWidth = 12 * scale;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(74 * scale, 276 * scale);
  context.quadraticCurveTo(122 * scale, 196 * scale, 80 * scale, 120 * scale);
  context.stroke();
  drawLeaf(context, 72 * scale, 135 * scale, 95 * scale, 58 * scale, AD_COLORS.lightGreen);
  drawLeaf(context, 38 * scale, 190 * scale, 95 * scale, 58 * scale, "#b8d63a");
  context.restore();
}

function drawRural(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  drawRoundedPanel(context, -185 * scale, 48 * scale, 370 * scale, 300 * scale, 28 * scale, "#e8f1d2");
  context.fillStyle = AD_COLORS.yellow;
  context.beginPath();
  context.arc(92 * scale, 115 * scale, 48 * scale, 0, Math.PI * 2);
  context.fill();
  drawLeaf(context, -162 * scale, 224 * scale, 330 * scale, 94 * scale, AD_COLORS.lightGreen);
  drawLeaf(context, -45 * scale, 244 * scale, 260 * scale, 78 * scale, "#b8d63a");
  context.fillStyle = "#8a5a2b";
  context.fillRect(-118 * scale, 154 * scale, 18 * scale, 90 * scale);
  context.fillStyle = AD_COLORS.mediumGreen;
  context.beginPath();
  context.arc(-109 * scale, 135 * scale, 44 * scale, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawThemeIllustration(context, visual, x, y, scale) {
  const drawers = {
    dog: drawDog,
    cat: drawCat,
    cow: drawCow,
    vet: drawVet,
    tools: drawTools,
    seeds: drawSeeds,
    fertilizer: drawFertilizer,
    rural: drawRural
  };

  drawers[visual](context, x, y, scale);
}

async function drawAdArt(product, notes, socialKey, aiImageSrc = "") {
  if (aiImageSrc) {
    await drawAIAdArt(product, notes, socialKey, aiImageSrc);
    return;
  }

  const format = SOCIAL_FORMATS[socialKey];
  const context = adCanvas.getContext("2d");
  const isVertical = format.height > format.width;
  const scale = format.width / 1080;
  const padding = isVertical ? 86 * scale : 64 * scale;
  const theme = getAdTheme(product, notes);

  adCanvas.width = format.width;
  adCanvas.height = format.height;
  context.clearRect(0, 0, format.width, format.height);

  const gradient = context.createLinearGradient(0, 0, format.width, format.height);
  gradient.addColorStop(0, AD_COLORS.darkGreen);
  gradient.addColorStop(0.52, AD_COLORS.mediumGreen);
  gradient.addColorStop(1, "#6f8f35");
  context.fillStyle = gradient;
  context.fillRect(0, 0, format.width, format.height);

  context.fillStyle = "rgba(255, 199, 60, 0.95)";
  context.beginPath();
  context.arc(format.width - padding * 1.18, padding * 1.18, 104 * scale, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255, 255, 255, 0.08)";
  for (let i = 0; i < 9; i += 1) {
    context.beginPath();
    context.arc((120 + i * 138) * scale, (format.height * 0.12 + (i % 3) * 86) * scale, 7 * scale, 0, Math.PI * 2);
    context.fill();
  }

  drawLeaf(context, -format.width * 0.1, format.height - 240 * scale, format.width * 0.72, 240 * scale, AD_COLORS.lightGreen);
  drawLeaf(context, format.width * 0.26, format.height - 190 * scale, format.width * 0.78, 210 * scale, "#b8d63a");

  drawRoundedPanel(context, padding * 0.72, padding * 0.72, format.width - padding * 1.44, format.height - padding * 1.44, 34 * scale, "rgba(255, 250, 241, 0.12)", false);

  drawBadge(context, "Oferta Verdes Campos", padding, padding * 1.28, scale);
  context.fillStyle = AD_COLORS.cream;
  context.font = `800 ${isVertical ? 38 * scale : 30 * scale}px Arial`;
  context.fillText("AGROPECUÁRIA E FERRAGEM", padding, padding * 2.55);

  const illustrationX = isVertical ? format.width / 2 : format.width - padding - 190 * scale;
  const illustrationY = isVertical ? 575 * scale : 118 * scale;
  drawThemeIllustration(context, theme.visual, illustrationX, illustrationY, isVertical ? 1.12 * scale : 0.72 * scale);

  drawBadge(context, theme.badge, padding, isVertical ? 860 * scale : 252 * scale, scale * 0.88, AD_COLORS.orange, AD_COLORS.white);
  context.fillStyle = AD_COLORS.yellow;
  context.font = `900 ${isVertical ? 116 * scale : 74 * scale}px Arial`;
  const titleWidth = isVertical ? format.width - padding * 2 : format.width * 0.52;
  wrapCanvasText(context, theme.label.toUpperCase(), padding, isVertical ? 1015 * scale : 355 * scale, titleWidth, isVertical ? 118 * scale : 80 * scale, 3);

  context.fillStyle = AD_COLORS.white;
  context.font = `700 ${isVertical ? 50 * scale : 32 * scale}px Arial`;
  wrapCanvasText(context, notes, padding, isVertical ? 1325 * scale : 510 * scale, isVertical ? format.width - padding * 2 : format.width * 0.55, isVertical ? 66 * scale : 44 * scale, isVertical ? 5 : 3);

  context.fillStyle = "rgba(255, 250, 241, 0.95)";
  context.font = `900 ${isVertical ? 42 * scale : 30 * scale}px Arial`;
  context.fillText("Verdes Campos", padding, isVertical ? 1670 * scale : 105 * scale);

  const ctaHeight = isVertical ? 118 * scale : 82 * scale;
  const ctaY = format.height - padding - ctaHeight;
  context.fillStyle = AD_COLORS.yellow;
  context.beginPath();
  context.roundRect(padding, ctaY, format.width - padding * 2, ctaHeight, 18 * scale);
  context.fill();

  context.fillStyle = AD_COLORS.darkGreen;
  context.textAlign = "center";
  context.font = `900 ${isVertical ? 46 * scale : 34 * scale}px Arial`;
  context.fillText("Peça agora pelo WhatsApp", format.width / 2, ctaY + ctaHeight * 0.64);
  context.textAlign = "left";

  context.fillStyle = "rgba(255, 255, 255, 0.88)";
  context.font = `700 ${isVertical ? 28 * scale : 22 * scale}px Arial`;
  context.fillText(format.label, padding, format.height - padding * 0.38);

  previewSize.textContent = `${format.label} - ${format.width}x${format.height}px`;
}

adForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const product = document.querySelector("#adProduct").value;
  const notes = document.querySelector("#adNotes").value.trim();
  const social = document.querySelector("#adSocial").value;

  if (!product || !notes || !social) {
    adMessage.textContent = "Preencha produto, observações e rede social para gerar a propaganda.";
    adMessage.classList.remove("is-success");
    adPreview.hidden = true;
    return;
  }

  generateAdButton.disabled = true;
  generateAdButton.textContent = "Gerando...";
  adMessage.textContent = "Gerando imagem criativa com IA...";
  adMessage.classList.add("is-success");

  try {
    const aiImageSrc = await requestAIImage(product, notes, social);
    await drawAdArt(product, notes, social, aiImageSrc);
    adMessage.textContent = "Propaganda com imagem de IA gerada. Você já pode baixar em PNG.";
  } catch (error) {
    adPreview.hidden = true;
    adMessage.textContent = "A API de IA ainda não está configurada ou falhou. Configure OPENAI_API_KEY no servidor para gerar imagens realistas.";
    adMessage.classList.remove("is-success");
  } finally {
    if (adCanvas.width > 0 && adMessage.classList.contains("is-success")) {
      adPreview.hidden = false;
    }
    generateAdButton.disabled = false;
    generateAdButton.textContent = "Gerar Propaganda";
  }
});

downloadAdButton.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "propaganda-verdes-campos.png";
  link.href = adCanvas.toDataURL("image/png");
  link.click();
});
