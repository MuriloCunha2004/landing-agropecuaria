const WHATSAPP_NUMBER = "5511999999999";
const DEFAULT_MESSAGE = "Olá! Vim pelo site da Verdes Campos e gostaria de atendimento.";

const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("[data-menu]");
const whatsappLinks = document.querySelectorAll("[data-whatsapp-link]");
const contactForm = document.querySelector("#contactForm");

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
