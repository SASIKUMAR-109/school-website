export const ALLOWED_HOSTS = ["apscert.gov.in", "scert.ap.gov.in", "cse.ap.gov.in"];

export function checkResourceUrl(
  raw: string
): { ok: true; url: string } | { ok: false; error: string } {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return { ok: false, error: "That is not a valid URL." };
  }
  if (u.protocol !== "https:") {
    return { ok: false, error: "The link must start with https://" };
  }
  if (u.username || u.password) {
    return { ok: false, error: "The link must not contain a username or password." };
  }
  const host = u.hostname.toLowerCase();
  const allowed = ALLOWED_HOSTS.some((h) => host === h || host.endsWith("." + h));
  if (!allowed) {
    return {
      ok: false,
      error: `Only official sites are allowed: ${ALLOWED_HOSTS.join(", ")}`,
    };
  }
  return { ok: true, url: u.toString() };
}