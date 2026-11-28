# ProofCert

Certificates that anyone can verify on Solana.

- Live demo: ADD_YOUR_VERCEL_LINK
- Demo video: ADD_YOUR_VIDEO_LINK
- Network: Solana Devnet

## The problem

Fake certificates are common. When a club, school, or training gives a certificate, it is hard for another person to know if it is real. Checking usually means calling or emailing the issuer.

## The solution

ProofCert lets an organizer issue a certificate and saves a fingerprint (a SHA-256 hash) of it on Solana. Anyone with the certificate link can check it in seconds. If one letter is changed, the check fails.

Only the hash is stored on-chain. Names and other details are never stored on Solana.

## How it works

1. The organizer connects a wallet (Phantom or Solflare) on Devnet.
2. The organizer enters the student name, course or event, and date.
3. The app creates a unique certificate ID and builds one text from the ID, name, course, date, and the issuer wallet address.
4. The app makes a SHA-256 hash of that text in the browser.
5. The app sends a Solana transaction with a Memo instruction: `ProofCert:v1:<hash>`. The organizer signs it.
6. The app creates a certificate page and a verify link that contains the transaction signature and the certificate details.
7. To verify, the app reads the transaction from Devnet, takes the memo and the signer (issuer) address, rebuilds the hash from the details in the link, and compares the two. Same = Valid. Different = Not valid.

## Architecture

- Frontend: React + Vite + TypeScript + Tailwind CSS
- Wallet: @solana/wallet-adapter-react (Phantom and Solflare are detected automatically)
- On-chain: Solana Memo program (`@solana/spl-memo`) on Devnet. No custom program is needed because the Memo program already stores the proof and the signer.
- No backend and no database. Solana is the source of truth.

Code map:

- `src/lib/cert.ts` - canonical text, SHA-256 hash, link builder
- `src/components/Issue.tsx` - issue form, hash, Memo transaction, certificate and link
- `src/components/Verify.tsx` - fetch transaction, read memo and issuer, compare hash
- `src/Providers.tsx` - Solana connection (Devnet) and wallet providers
- `src/App.tsx` - layout and tabs

## Run locally

1. Install Node.js 20 or newer.
2. Install the Phantom wallet and switch it to Devnet (Settings > Developer Settings > Testnet Mode > Solana Devnet).
3. Get free devnet SOL at https://faucet.solana.com
4. Run:

```bash
git clone ADD_YOUR_REPO_LINK
cd proofcert
npm install
npm run dev
```

5. Open http://localhost:5173

## Deploy

Push to GitHub, import the repo on Vercel, and deploy. No environment variables are needed.

## Limits

- Anyone can issue a certificate from their own wallet. A verifier must trust the issuer wallet address that the app shows.
- The verify link carries the certificate details, so it should be shared only with people who may see them.

## Next steps

- Custom Anchor program with an issuer registry (trusted issuers)
- QR code and PDF export
- Revoking certificates
