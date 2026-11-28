import { useEffect, useState } from 'react'
import { useConnection } from '@solana/wallet-adapter-react'
import { MEMO_PREFIX, canonical, explorerTx, sha256Hex } from '../lib/cert'

type Fields = { sig: string; id: string; name: string; course: string; date: string }

type Result = {
  status: 'valid' | 'invalid' | 'notfound' | 'error'
  message: string
  issuer?: string
  time?: string
}

function fromParams(p: URLSearchParams): Fields {
  return {
    sig: p.get('sig') ?? '',
    id: p.get('id') ?? '',
    name: p.get('name') ?? '',
    course: p.get('course') ?? '',
    date: p.get('date') ?? '',
  }
}

export default function Verify() {
  const { connection } = useConnection()
  const [link, setLink] = useState('')
  const [fields, setFields] = useState<Fields | null>(() => {
    const p = new URLSearchParams(window.location.search)
    return p.get('sig') ? fromParams(p) : null
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result | null>(null)

  async function run(f: Fields) {
    setLoading(true)
    setResult(null)
    try {
      const tx = await connection.getParsedTransaction(f.sig, {
        maxSupportedTransactionVersion: 0,
        commitment: 'confirmed',
      })
      if (!tx) {
        setResult({ status: 'notfound', message: 'Transaction not found on Solana devnet.' })
        return
      }
      if (tx.meta?.err) {
        setResult({ status: 'invalid', message: 'This transaction failed on Solana.' })
        return
      }

      let memo: string | null = null
      for (const ix of tx.transaction.message.instructions) {
        if ('parsed' in ix && ix.program === 'spl-memo') {
          memo = String(ix.parsed)
          break
        }
      }
      if (!memo) {
        setResult({ status: 'invalid', message: 'No ProofCert memo in this transaction.' })
        return
      }

      const issuer = tx.transaction.message.accountKeys[0].pubkey.toBase58()
      const hash = await sha256Hex(
        canonical({ id: f.id, name: f.name, course: f.course, date: f.date }, issuer),
      )
      const time = tx.blockTime ? new Date(tx.blockTime * 1000).toLocaleString() : undefined

      if (memo === MEMO_PREFIX + hash) {
        setResult({ status: 'valid', message: 'Valid certificate', issuer, time })
      } else {
        setResult({
          status: 'invalid',
          message: 'Not valid. The details do not match the proof on Solana.',
          issuer,
          time,
        })
      }
    } catch (err) {
      setResult({
        status: 'error',
        message: err instanceof Error ? err.message : 'Could not check this certificate.',
      })
    } finally {
      setLoading(false)
    }
  }

  // If the page was opened from a certificate link, check it right away
  useEffect(() => {
    if (fields) run(fields)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleLink() {
    try {
      const p = new URL(link.trim()).searchParams
      if (!p.get('sig')) throw new Error('no sig')
      const f = fromParams(p)
      setFields(f)
      run(f)
    } catch {
      setFields(null)
      setResult({ status: 'error', message: 'This is not a valid ProofCert link.' })
    }
  }

  const color =
    result?.status === 'valid'
      ? 'border-green-500 text-green-400'
      : 'border-red-500 text-red-400'

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-white/10 p-5">
        <h2 className="text-xl font-semibold">Verify a certificate</h2>
        <input
          className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 outline-none focus:border-purple-400"
          placeholder="Paste the certificate link here"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        <button
          onClick={handleLink}
          disabled={loading || !link.trim()}
          className="w-full rounded-lg bg-purple-600 py-2 font-medium hover:bg-purple-500 disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Verify'}
        </button>
      </div>

      {fields && (
        <div className="space-y-1 rounded-xl border border-white/10 p-5 text-sm">
          <p><span className="text-gray-400">Name:</span> {fields.name}</p>
          <p><span className="text-gray-400">Course:</span> {fields.course}</p>
          <p><span className="text-gray-400">Date:</span> {fields.date}</p>
          <p className="break-all"><span className="text-gray-400">Transaction:</span> {fields.sig}</p>
        </div>
      )}

      {loading && <p className="text-gray-400">Checking Solana devnet...</p>}

      {result && (
        <div className={`space-y-2 rounded-xl border-2 p-5 ${color}`}>
          <p className="text-2xl font-bold">
            {result.status === 'valid' ? '✓ ' : '✗ '}
            {result.message}
          </p>
          {result.issuer && (
            <p className="break-all text-sm text-gray-300">Issued by: {result.issuer}</p>
          )}
          {result.time && <p className="text-sm text-gray-300">Saved on Solana: {result.time}</p>}
          {fields && (
            <a
              href={explorerTx(fields.sig)}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-sm text-purple-300 underline"
            >
              View on Solana Explorer
            </a>
          )}
        </div>
      )}
    </div>
  )
}
