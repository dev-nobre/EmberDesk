import { useState } from "react";
import { Copy } from "lucide-react";
import Button from "../ui/Button";
import { useTranslation } from "../../hooks/useTranslation";

export default function ClientTokenNotice({ token, onDone }) {
  const [copied, setCopied] = useState(false);
  const { t } = useTranslation();

  const copy = async () => {
    await navigator.clipboard.writeText(token);
    setCopied(true);
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <p className="text-sm text-fg">{t("assets.token.text")}</p>
      <code className="rounded-lg border border-line bg-canvas p-3 font-mono text-[13px] break-all text-fg">
        {token}
      </code>
      <div className="flex justify-end gap-2.5">
        <Button variant="secondary" onClick={copy}>
          <Copy size={14} aria-hidden="true" />
          {copied ? t("assets.token.copied") : t("assets.token.copy")}
        </Button>
        <Button onClick={onDone}>{t("common.done")}</Button>
      </div>
    </div>
  );
}
