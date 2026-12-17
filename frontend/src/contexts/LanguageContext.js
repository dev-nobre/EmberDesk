import { createContext } from "react";
import { LANGUAGES, translate } from "../i18n/translate";

export const LanguageContext = createContext({
  language: "en",
  locale: LANGUAGES.en.locale,
  t: (key, vars) => translate("en", key, vars),
  setLanguage: () => {},
});
