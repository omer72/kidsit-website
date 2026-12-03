import { NextResponse } from "next/server";

// Web Bot Auth key directory (JWKS format). The matching Ed25519 private key is kept only at
// .secrets/web-bot-auth-ed25519.pem in the deploy environment (gitignored, never committed, never
// printed) — generated once for this PR; Omer should rotate/re-generate before relying on it in
// production. This directory alone does not sign anything: it only lets a verifier check
// signatures a future signing step would add to outbound requests, which is not implemented here
// (Kidsit does not yet send signed outbound bot requests).
const KID = "kidsit-2026-12";

export function GET() {
  return NextResponse.json(
    {
      keys: [
        {
          kty: "OKP",
          crv: "Ed25519",
          x: "9882UOlotWUAx96MWD-3m0H03eV1HfH41WWUgM-d440",
          kid: KID,
          alg: "eddsa",
          nbf: Math.floor(Date.UTC(2026, 11, 3) / 1000),
          exp: Math.floor(Date.UTC(2027, 11, 3) / 1000),
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/http-message-signatures-directory+json",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
