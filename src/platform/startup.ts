/** Whether the start failed because a file did not arrive: a script that is loaded later (each browser has its own words for it) or a picture. */
export const partMissing = (e: unknown) => {
  const { name = "", message = "" } = (e ?? {}) as { name?: string; message?: string };
  return name === "EncodingError" || /dynamically imported module|importing a module script failed|error loading dynamically|unable to preload|failed to fetch|load failed/i.test(message);
};
