const partsIn = (date, timeZone) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(date)
      .map((part) => [part.type, Number(part.value)]),
  );

const offsetMs = (date, timeZone) => {
  const parts = partsIn(date, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
};

// Midnight of the current day in the company's time zone, as a UTC instant.
export const startOfDay = (now, timeZone) => {
  const parts = partsIn(now, timeZone);
  const utcMidnight = Date.UTC(parts.year, parts.month - 1, parts.day);
  return new Date(utcMidnight - offsetMs(new Date(utcMidnight), timeZone));
};

export const isValidTimeZone = (timeZone) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
};
