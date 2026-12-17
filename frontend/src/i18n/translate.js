import en from "./en";
import pt from "./pt";

export const LANGUAGES = {
  en: { label: "English", locale: "en-US", messages: en },
  pt: { label: "Português", locale: "pt-BR", messages: pt },
};

export const STORAGE_KEY = "emberdesk_language";

const lookup = (messages, key) =>
  key.split(".").reduce((node, part) => node?.[part], messages);

export const translate = (language, key, vars = {}) => {
  const text =
    lookup(LANGUAGES[language].messages, key) ?? lookup(en, key) ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match,
  );
};

export const initialLanguage = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && saved in LANGUAGES) return saved;
  return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
};
