const OPENAI_IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1-mini";

function normalizeText(value = "") {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getApiSize(finalWidth, finalHeight) {
  if (finalWidth === finalHeight) return "1024x1024";
  return finalHeight > finalWidth ? "1024x1536" : "1536x1024";
}

function buildPrompt({ product, notes, socialLabel }) {
  const text = normalizeText(`${product} ${notes}`);
  let subject = "agropecuaria brasileira moderna, produtos rurais e campo verde";

  if (product === "Ração") {
    if (text.includes("gato")) subject = "gato bonito e saudavel ao lado de saco de racao premium em loja agropecuaria";
    else if (text.includes("gado") || text.includes("bovino") || text.includes("vaca")) subject = "gado no campo com saco de racao e clima de fazenda produtiva";
    else subject = "cachorro feliz ao lado de saco de racao premium em loja agropecuaria";
  }

  if (product === "Medicamento veterinário") {
    subject = "veterinario sorridente segurando medicamento veterinario com animal ao fundo em agropecuaria";
  }

  if (product === "Ferramenta rural") {
    subject = "ferramentas rurais novas organizadas em bancada rustica com campo ao fundo";
  }

  if (product === "Sementes") {
    subject = "sementes em destaque com plantinhas brotando em solo fertil e campo verde ao fundo";
  }

  if (product === "Adubo") {
    subject = "saco de adubo com plantas fortes crescendo em lavoura verde";
  }

  if (product === "Produto personalizado") {
    subject = "produto agropecuario em destaque com visual comercial moderno e rural";
  }

  return [
    `Crie uma imagem publicitaria muito chamativa para ${socialLabel}.`,
    `Tema principal: ${subject}.`,
    `Briefing do cliente: ${notes}.`,
    "Estilo: fotografia comercial realista com toque premium, iluminação bonita, cores verdes e amarelas, visual agro/rural brasileiro, composição de anúncio de agropecuária.",
    "Importante: não coloque textos, preços, logos, marcas fictícias nem letras na imagem. Deixe espaço visual para o site aplicar textos por cima depois."
  ].join(" ");
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.status(405).json({ error: "Use POST." });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    response.status(500).json({ error: "OPENAI_API_KEY não configurada no servidor." });
    return;
  }

  try {
    const { product, notes, socialLabel, width, height } = request.body || {};

    if (!product || !notes || !socialLabel || !width || !height) {
      response.status(400).json({ error: "Produto, observações, rede social e tamanho são obrigatórios." });
      return;
    }

    const openaiResponse = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: OPENAI_IMAGE_MODEL,
        prompt: buildPrompt({ product, notes, socialLabel }),
        size: getApiSize(width, height),
        quality: "medium",
        n: 1
      })
    });

    const data = await openaiResponse.json();

    if (!openaiResponse.ok) {
      response.status(openaiResponse.status).json({
        error: data.error?.message || "Erro ao gerar imagem com IA."
      });
      return;
    }

    response.status(200).json({
      imageBase64: data.data?.[0]?.b64_json,
      model: OPENAI_IMAGE_MODEL
    });
  } catch (error) {
    response.status(500).json({ error: error.message || "Erro inesperado ao gerar imagem." });
  }
}
