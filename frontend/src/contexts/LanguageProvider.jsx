import { useCallback, useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./LanguageContext.js";
import {
  LANGUAGES,
  STORAGE_KEY,
  initialLanguage,
  translate,
} from "../i18n/translate";

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES[language].locale;
  }, [language]);

  // Stored only when the user picks a language explicitly.
  const setLanguage = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLanguageState(next);
  }, []);

  const value = useMemo(
    () => ({
      language,
      locale: LANGUAGES[language].locale,
      t: (key, vars) => translate(language, key, vars),
      setLanguage,
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
