import Badge from "../ui/Badge";
import { TICKET_PRIORITY, TICKET_STATUS } from "../../constants/tickets";

export function StatusBadge({ status }) {
  const config = TICKET_STATUS[status];
  return <Badge tone={config.tone}>{config.label}</Badge>;
}

export function PriorityBadge({ priority }) {
  const config = TICKET_PRIORITY[priority];
  return <Badge tone={config.tone}>{config.label}</Badge>;
}
