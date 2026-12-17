import { useContext } from "react";
import { LanguageContext } from "../contexts/LanguageContext.js";

export function useTranslation() {
  return useContext(LanguageContext);
}
