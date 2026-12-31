export function mozConfigured() {
  return Boolean(process.env.MOZ_ACCESS_ID && process.env.MOZ_SECRET_KEY);
}
