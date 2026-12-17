import { useState } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

// Remount it with key={query} so it follows URL changes (back button, links).
export default function TicketSearch({ query, onSearch }) {
  const [text, setText] = useState(query);
  const { t } = useTranslation();

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(text.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <Search
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        aria-label={t("tickets.search")}
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        placeholder={t("tickets.searchPlaceholder")}
        className="w-80 rounded-lg border border-line bg-surface py-2 pr-3 pl-9 text-[13px] text-fg outline-none placeholder:text-muted focus:border-brand"
      />
    </form>
  );
}
