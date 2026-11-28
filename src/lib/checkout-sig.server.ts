// HMAC signature binding a checkout to the signed-in account, so the payment
// webhook only credits the account that actually started the checkout.
async function key() {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Missing signing key");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`checkout-owner:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}
export async function signCheckoutOwner(userId: string): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(userId));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}
export async function verifyCheckoutOwner(userId: string, sig: unknown): Promise<boolean> {
  if (typeof sig !== "string" || sig.length !== 64) return false;
  const expected = await signCheckoutOwner(userId);
  let diff = 0;
  for (let i = 0; i < 64; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
