export const TICKET_STATUS = {
  open: { tone: "danger" },
  in_progress: { tone: "warning" },
  resolved: { tone: "success" },
};

export const TICKET_PRIORITY = {
  low: { tone: "neutral" },
  medium: { tone: "warning" },
  high: { tone: "danger" },
  critical: { tone: "critical" },
};

// Labels live in the translation files under "<namespace>.<value>".
export const toOptions = (config, t, namespace) =>
  Object.keys(config).map((value) => ({
    value,
    label: t(`${namespace}.${value}`),
  }));
