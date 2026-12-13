// Turns a password into a long "hash" so the real password is never stored.
// crypto.subtle.digest is asynchronous, so this function returns a Promise
// and must be used with async/await.
export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  // Convert the raw bytes into a readable hex string
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
