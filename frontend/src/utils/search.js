export const normalizeText = (value = "") =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

// Every word of the query must appear in at least one of the given fields.
export const matchesQuery = (query, fields) => {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const haystack = normalizeText(fields.filter(Boolean).join(" "));
  return terms.every((term) => haystack.includes(term));
};
