// Face ID pelo próprio iPhone (WebAuthn). Serve de cadeado local: quem confere o rosto é o aparelho, e nada é enviado.
const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const sorteio = () => crypto.getRandomValues(new Uint8Array(32));

export async function temRosto() {
  try { return !!window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; }
}
/** Cadastra e devolve o código da chave. Lança erro se a pessoa cancelar. */
export async function cadastrarRosto(): Promise<string> {
  const c = (await navigator.credentials.create({ publicKey: {
    challenge: sorteio(), rp: { name: "Quintal" }, user: { id: sorteio(), name: "Pais", displayName: "Pais" },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], timeout: 60000,
    authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "preferred" } } })) as PublicKeyCredential | null;
  if (!c) throw new Error("sem chave");
  return b64(c.rawId);
}
export async function conferirRosto(id: string, signal?: AbortSignal): Promise<boolean> {
  try {
    const c = (await navigator.credentials.get({ signal, publicKey: { challenge: sorteio(), userVerification: "required", timeout: 60000, allowCredentials: [{ type: "public-key", id: bytes(id), transports: ["internal"] }] } })) as PublicKeyCredential | null;
    if (!c || b64(c.rawId) !== id) return false;
    // Bit 4: o aparelho confirmou o rosto (ou o código do iPhone).
    return (new Uint8Array((c.response as AuthenticatorAssertionResponse).authenticatorData)[32] & 4) !== 0;
  } catch { return false; }
}
