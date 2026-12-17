import Badge from "../ui/Badge";
import { TICKET_PRIORITY, TICKET_STATUS } from "../../constants/tickets";
import { useTranslation } from "../../hooks/useTranslation";

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  return (
    <Badge tone={TICKET_STATUS[status].tone}>
      {t(`ticketStatus.${status}`)}
    </Badge>
  );
}

export function PriorityBadge({ priority }) {
  const { t } = useTranslation();
  return (
    <Badge tone={TICKET_PRIORITY[priority].tone}>
      {t(`ticketPriority.${priority}`)}
    </Badge>
  );
}
