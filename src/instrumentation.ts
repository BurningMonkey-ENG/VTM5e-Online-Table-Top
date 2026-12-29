/** Next.js runs this once, before the server takes requests. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { stopWithoutSettings } = await import("@/server/running");
  stopWithoutSettings();
}
