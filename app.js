const offersElement = document.querySelector("#offers");
const statusElement = document.querySelector("#status");
const searchElement = document.querySelector("#search");

let offers = [];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (character === '"' && next === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field.trim());
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && next === "\n") index += 1;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);
  if (quoted) throw new Error("O CSV tem um campo entre aspas que não foi fechado.");
  if (rows.length === 0) return [];

  const headers = rows.shift().map((header) => header.replace(/^\uFEFF/, "").toLowerCase());
  const required = ["title", "category", "price", "affiliate_url", "description", "image_url"];
  const missing = required.filter((header) => !headers.includes(header));
  if (missing.length) {
    throw new Error(`Colunas ausentes no CSV: ${missing.join(", ")}.`);
  }

  return rows.map((cells, rowIndex) => {
    const record = Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""]));
    if (!record.title || !record.affiliate_url) {
      throw new Error(`A linha ${rowIndex + 2} precisa ter title e affiliate_url.`);
    }

    const affiliateUrl = new URL(record.affiliate_url);
    const isShopeeDomain =
      affiliateUrl.hostname === "shope.ee" ||
      affiliateUrl.hostname === "collshp.com" ||
      affiliateUrl.hostname.endsWith(".shopee.com.br") ||
      affiliateUrl.hostname === "shopee.com.br";
    if (affiliateUrl.protocol !== "https:" || !isShopeeDomain) {
      throw new Error(`O link da linha ${rowIndex + 2} precisa ser HTTPS e pertencer à Shopee.`);
    }

    if (record.image_url) {
      const imageUrl = new URL(record.image_url);
      if (imageUrl.protocol !== "https:") {
        throw new Error(`A imagem da linha ${rowIndex + 2} precisa usar HTTPS.`);
      }
    }

    return record;
  });
}

function createTextElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderOffers() {
  const query = searchElement.value.trim().toLocaleLowerCase("pt-BR");
  const visibleOffers = offers.filter((offer) =>
    `${offer.title} ${offer.category} ${offer.description}`.toLocaleLowerCase("pt-BR").includes(query),
  );
  offersElement.replaceChildren();

  for (const offer of visibleOffers) {
    const card = document.createElement("article");
    card.className = "offer-card";

    if (offer.image_url) {
      const image = document.createElement("img");
      image.className = "offer-image";
      image.src = offer.image_url;
      image.alt = offer.title;
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.addEventListener("error", () => {
        image.replaceWith(createTextElement("div", "image-placeholder", "Imagem indisponível"));
      }, { once: true });
      card.append(image);
    } else {
      card.append(createTextElement("div", "image-placeholder", "Oferta selecionada"));
    }

    const content = document.createElement("div");
    content.className = "offer-content";
    content.append(createTextElement("p", "offer-category", offer.category || "Destaque"));
    content.append(createTextElement("h3", "offer-title", offer.title));
    content.append(createTextElement("p", "offer-description", offer.description));

    if (offer.price) {
      content.append(createTextElement("p", "offer-price", offer.price));
    }

    const link = document.createElement("a");
    link.className = "offer-link";
    link.href = offer.affiliate_url;
    link.target = "_blank";
    link.rel = "sponsored nofollow noopener noreferrer";
    link.textContent = "Ver na Shopee";
    content.append(link);
    card.append(content);
    offersElement.append(card);
  }

  statusElement.textContent = visibleOffers.length
    ? `${visibleOffers.length} ${visibleOffers.length === 1 ? "oferta disponível" : "ofertas disponíveis"}.`
    : query
      ? "Nenhuma oferta corresponde à busca."
      : "Ainda não há ofertas cadastradas.";
}

async function loadOffers() {
  try {
    const response = await fetch("./offers.csv", { cache: "no-store" });
    if (!response.ok) throw new Error(`Não foi possível carregar offers.csv (${response.status}).`);
    offers = parseCsv(await response.text());
    renderOffers();
  } catch (error) {
    statusElement.textContent = `Erro ao carregar as ofertas: ${error.message}`;
  }
}

searchElement.addEventListener("input", renderOffers);
loadOffers();
