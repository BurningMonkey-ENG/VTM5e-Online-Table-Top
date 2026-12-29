export type Answer =
  | { kind: "done"; body: unknown }
  /** No answer came, or none that can be read. It is not known what the server did. */
  | { kind: "lost" }
  | { kind: "refused"; code: string; message: string };

/**
 * Sends once and never again by itself (DICE-24). After 10 seconds without an answer it calls
 * `onSlow` (ARCH-30), and after 30 it gives up.
 */
export async function send(path: string, body: unknown, onSlow: () => void): Promise<Answer> {
  const stop = new AbortController();
  const slow = setTimeout(onSlow, 10_000);
  const timer = setTimeout(() => stop.abort(), 30_000);
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: stop.signal,
    });
    const answer = await response.json();
    if (response.ok) return { kind: "done", body: answer };
    return { kind: "refused", code: String(answer.code), message: String(answer.message) };
  } catch {
    return { kind: "lost" };
  } finally {
    clearTimeout(slow);
    clearTimeout(timer);
  }
}
