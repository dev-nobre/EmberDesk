import { HelpCircle, Monitor, Printer, Server, Wifi } from "lucide-react";
import Badge from "../ui/Badge";
import { ASSET_STATUS, ASSET_TYPE } from "../../constants/assets";

const icons = {
  computer: Monitor,
  monitor: Monitor,
  printer: Printer,
  server: Server,
  router: Wifi,
  other: HelpCircle,
};

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-3 text-[13px]">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate text-right text-fg">{children || "—"}</dd>
    </div>
  );
}

export default function AssetCard({ asset, onEdit }) {
  const Icon = icons[asset.type] ?? HelpCircle;
  const status = ASSET_STATUS[asset.status];

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-canvas text-brand">
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-fg">
              {asset.name}
            </h2>
            <p className="text-xs text-muted">
              {ASSET_TYPE[asset.type]?.label}
            </p>
          </div>
        </div>
        <Badge tone={status?.tone}>{status?.label}</Badge>
      </header>

      <dl className="flex flex-col gap-2">
        <Row label="Customer">{asset.customer?.name}</Row>
        <Row label="Serial Number">{asset.serialNumber}</Row>
        <Row label="Machine User">{asset.assignedTo}</Row>
        <Row label="Responsible">{asset.responsible?.name}</Row>
        {asset.specs?.os && <Row label="OS">{asset.specs.os}</Row>}
        {asset.specs?.ram && <Row label="RAM">{asset.specs.ram}</Row>}
      </dl>

      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(asset)}
          aria-label={`Edit ${asset.name}`}
          className="cursor-pointer self-end text-[13px] font-medium text-brand hover:underline"
        >
          Edit
        </button>
      )}
    </article>
  );
}
