export const normalizeText = (value = "") =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchTerms = (query) =>
  normalizeText(query).split(" ").filter(Boolean).slice(0, 8);
