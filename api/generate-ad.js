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
  const productKey = normalizeText(product);
  let subject = "a realistic Brazilian farm supply store campaign scene with rural products, green fields, warm sunlight and premium commercial styling";

  if (productKey === "racao") {
    if (text.includes("gato")) {
      subject = "a beautiful healthy cat beside a premium pet food bag in a warm farm supply store scene, realistic fur, natural light, product grains visible";
    } else if (text.includes("gado") || text.includes("bovino") || text.includes("vaca")) {
      subject = "a photorealistic beef cattle pasture at golden hour, a strong calf close to camera, a large blank feed bag and a pile of cattle feed grains on a rustic wooden table, herd and farm gate in the background";
    } else {
      subject = "a happy realistic dog beside a premium dog food bag, visible kibble grains, warm farm supply store atmosphere, green and yellow commercial accents";
    }
  }

  if (productKey === "medicamento veterinario") {
    subject = "a realistic veterinarian in a clean rural clinic holding a veterinary medicine bottle, with a healthy animal nearby, trustworthy professional expression, farm supply store context";
  }

  if (productKey === "ferramenta rural") {
    subject = "realistic new rural tools arranged on a rustic wooden workbench, farm fence and field in the background, strong durable commercial look";
  }

  if (productKey === "sementes") {
    subject = "macro realistic seeds spilling from a kraft bag, seedlings growing in fertile soil, green crop field at sunrise, premium agriculture campaign look";
  }

  if (productKey === "adubo") {
    subject = "a realistic fertilizer bag beside vigorous green plants in fertile soil, healthy crop rows in the background, bright premium agribusiness advertising style";
  }

  if (productKey === "produto personalizado") {
    subject = "a realistic custom farm supply product hero shot, rural Brazilian countryside, premium advertising composition, green and yellow brand atmosphere";
  }

  return [
    `Create a high-end photorealistic advertising background for ${socialLabel}.`,
    `Main subject: ${subject}.`,
    `Customer briefing: ${notes}.`,
    "Visual direction: realistic photography, not illustration, not flat vector, not cartoon. Use dramatic golden-hour lighting, shallow depth of field, crisp product details, rich green and yellow agro brand accents, rustic Brazilian countryside mood, premium agribusiness campaign composition.",
    "Composition: place the main animal/product clearly in the left or center-left area, add a dynamic green brush-stroke or curved green/yellow graphic area on the right/top for future text overlay, include natural foreground details such as grains, leaves, soil, wood, pasture or farm fence.",
    "Important: do not add any readable text, prices, logos, labels, watermarks, random letters or fake brand names. Leave clean empty space for the website to place text later."
  ].join(" ");
}

async function readJsonBody(request) {
  if (request.body && typeof request.body === "object") {
    return request.body;
  }

  if (typeof request.body === "string") {
    return JSON.parse(request.body || "{}");
  }

  let rawBody = "";

  for await (const chunk of request) {
    rawBody += chunk;
  }

  return rawBody ? JSON.parse(rawBody) : {};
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
    const body = await readJsonBody(request);
    const { product, notes, socialLabel, width, height } = body;

    if (!product || !notes || !socialLabel || !width || !height) {
      response.status(400).json({
        error: "Produto, observações, rede social e tamanho são obrigatórios.",
        receivedFields: Object.keys(body)
      });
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
