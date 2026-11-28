export const MEMO_PREFIX = 'ProofCert:v1:'

export type CertData = {
  id: string
  name: string
  course: string
  date: string
}

// Same text on Issue and Verify, so the hash matches
export function canonical(d: CertData, issuer: string): string {
  return JSON.stringify([d.id, d.name.trim(), d.course.trim(), d.date, issuer])
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function explorerTx(sig: string): string {
  return `https://explorer.solana.com/tx/${sig}?cluster=devnet`
}

export function buildLink(sig: string, d: CertData): string {
  const p = new URLSearchParams({
    sig,
    id: d.id,
    name: d.name,
    course: d.course,
    date: d.date,
  })
  return `${window.location.origin}/?${p.toString()}`
}
