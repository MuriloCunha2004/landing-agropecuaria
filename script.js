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
  cream: "#fffaf1",
  white: "#ffffff"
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

function drawAdArt(product, notes, socialKey) {
  const format = SOCIAL_FORMATS[socialKey];
  const context = adCanvas.getContext("2d");
  const isVertical = format.height > format.width;
  const scale = format.width / 1080;
  const padding = isVertical ? 86 * scale : 64 * scale;

  adCanvas.width = format.width;
  adCanvas.height = format.height;
  context.clearRect(0, 0, format.width, format.height);

  const gradient = context.createLinearGradient(0, 0, format.width, format.height);
  gradient.addColorStop(0, AD_COLORS.darkGreen);
  gradient.addColorStop(0.52, AD_COLORS.mediumGreen);
  gradient.addColorStop(1, "#6f8f35");
  context.fillStyle = gradient;
  context.fillRect(0, 0, format.width, format.height);

  context.fillStyle = "rgba(255, 199, 60, 0.92)";
  context.beginPath();
  context.arc(format.width - padding * 1.15, padding * 1.25, 96 * scale, 0, Math.PI * 2);
  context.fill();

  drawLeaf(context, -format.width * 0.1, format.height - 240 * scale, format.width * 0.72, 240 * scale, AD_COLORS.lightGreen);
  drawLeaf(context, format.width * 0.26, format.height - 190 * scale, format.width * 0.78, 210 * scale, "#b8d63a");

  context.fillStyle = "rgba(255, 250, 241, 0.12)";
  context.beginPath();
  context.roundRect(padding * 0.75, padding * 0.75, format.width - padding * 1.5, format.height - padding * 1.5, 34 * scale);
  context.fill();

  context.fillStyle = AD_COLORS.cream;
  context.font = `800 ${isVertical ? 42 * scale : 34 * scale}px Arial`;
  context.fillText("VERDES CAMPOS", padding, padding + 18 * scale);

  context.fillStyle = AD_COLORS.yellow;
  context.font = `900 ${isVertical ? 132 * scale : 92 * scale}px Arial`;
  wrapCanvasText(context, product.toUpperCase(), padding, isVertical ? 360 * scale : 230 * scale, format.width - padding * 2, isVertical ? 138 * scale : 98 * scale, 3);

  context.fillStyle = AD_COLORS.white;
  context.font = `700 ${isVertical ? 56 * scale : 38 * scale}px Arial`;
  wrapCanvasText(context, notes, padding, isVertical ? 780 * scale : 390 * scale, format.width - padding * 2, isVertical ? 72 * scale : 52 * scale, isVertical ? 7 : 3);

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

adForm.addEventListener("submit", (event) => {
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

  drawAdArt(product, notes, social);
  adMessage.textContent = "Propaganda gerada. Você já pode baixar a imagem em PNG.";
  adMessage.classList.add("is-success");
  adPreview.hidden = false;
});

downloadAdButton.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "propaganda-verdes-campos.png";
  link.href = adCanvas.toDataURL("image/png");
  link.click();
});
