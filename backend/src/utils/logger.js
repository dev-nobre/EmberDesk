const write = (level, data) => {
  if (process.env.NODE_ENV === "test") return;
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    ...data,
  });
  if (level === "error") console.error(line);
  else console.log(line);
};

export const logger = {
  info: (data) => write("info", data),
  error: (data) => write("error", data),
};
