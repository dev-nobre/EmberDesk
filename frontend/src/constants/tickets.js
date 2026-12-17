export const TICKET_STATUS = {
  open: { label: "Open", tone: "danger" },
  in_progress: { label: "In Progress", tone: "warning" },
  resolved: { label: "Resolved", tone: "success" },
};

export const TICKET_PRIORITY = {
  low: { label: "Low", tone: "neutral" },
  medium: { label: "Medium", tone: "warning" },
  high: { label: "High", tone: "danger" },
  critical: { label: "Critical", tone: "critical" },
};

export const toOptions = (config) =>
  Object.entries(config).map(([value, { label }]) => ({ value, label }));
