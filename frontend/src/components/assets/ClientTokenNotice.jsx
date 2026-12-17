import { useState } from "react";
import { Copy } from "lucide-react";
import Button from "../ui/Button";

export default function ClientTokenNotice({ token, onDone }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(token);
    setCopied(true);
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <p className="text-sm text-fg">
        This is the asset&apos;s client token. It is shown only now: store it in
        the desktop client of this machine. If it is lost, generate a new one.
      </p>
      <code className="rounded-lg border border-line bg-canvas p-3 font-mono text-[13px] break-all text-fg">
        {token}
      </code>
      <div className="flex justify-end gap-2.5">
        <Button variant="secondary" onClick={copy}>
          <Copy size={14} aria-hidden="true" />
          {copied ? "Copied" : "Copy token"}
        </Button>
        <Button onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}
