import { useState, type FormEvent } from 'react'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { Transaction } from '@solana/web3.js'
import { createMemoInstruction } from '@solana/spl-memo'
import { MEMO_PREFIX, buildLink, canonical, explorerTx, sha256Hex } from '../lib/cert'

type Issued = {
  link: string
  sig: string
  hash: string
  name: string
  course: string
  date: string
  issuer: string
}

export default function Issue() {
  const { connection } = useConnection()
  const { publicKey, sendTransaction, signTransaction } = useWallet()

  const [name, setName] = useState('')
  const [course, setCourse] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [issued, setIssued] = useState<Issued | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setIssued(null)
    setCopied(false)

    if (!publicKey) {
      setError('Connect your wallet first.')
      return
    }
    const n = name.trim()
    const c = course.trim()
    if (!n || !c || !date) {
      setError('Please fill all fields.')
      return
    }

    setLoading(true)
    try {
      const issuer = publicKey.toBase58()
      const data = { id: crypto.randomUUID(), name: n, course: c, date }
      const hash = await sha256Hex(canonical(data, issuer))

      const tx = new Transaction().add(
        createMemoInstruction(MEMO_PREFIX + hash, [publicKey]),
      )
      const latest = await connection.getLatestBlockhash('confirmed')
      tx.recentBlockhash = latest.blockhash
      tx.feePayer = publicKey

      // Sign in the wallet, then send through our own devnet connection
      let sig: string
      if (signTransaction) {
        const signed = await signTransaction(tx)
        sig = await connection.sendRawTransaction(signed.serialize(), {
          preflightCommitment: 'confirmed',
        })
      } else {
        sig = await sendTransaction(tx, connection)
      }

      await connection.confirmTransaction(
        {
          signature: sig,
          blockhash: latest.blockhash,
          lastValidBlockHeight: latest.lastValidBlockHeight,
        },
        'confirmed',
      )

      setIssued({
        link: buildLink(sig, data),
        sig,
        hash,
        name: n,
        course: c,
        date,
        issuer,
      })
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function copyLink() {
    if (!issued) return
    await navigator.clipboard.writeText(issued.link)
    setCopied(true)
  }

  const input =
    'w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 outline-none focus:border-purple-400'

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-white/10 p-5">
        <h2 className="text-xl font-semibold">Issue a certificate</h2>
        <div>
          <label className="mb-1 block text-sm text-gray-400">Student name</label>
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-400">Course or event</label>
          <input className={input} value={course} onChange={(e) => setCourse(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-gray-400">Date</label>
          <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-purple-600 py-2 font-medium hover:bg-purple-500 disabled:opacity-50"
        >
          {loading ? 'Saving on Solana...' : 'Issue certificate'}
        </button>
        {!publicKey && (
          <p className="text-sm text-yellow-400">Connect your wallet (top right) to issue.</p>
        )}
        {error && <p className="break-words text-sm text-red-400">{error}</p>}
      </form>

      {issued && (
        <div className="space-y-4">
          <div className="rounded-xl border-2 border-purple-400 bg-white/5 p-8 text-center">
            <p className="text-sm tracking-widest text-purple-300">Certificate</p>
            <p className="mt-4 text-sm text-gray-400">This certifies that</p>
            <p className="mt-1 text-3xl font-bold">{issued.name}</p>
            <p className="mt-4 text-sm text-gray-400">has completed</p>
            <p className="mt-1 text-xl">{issued.course}</p>
            <p className="mt-4 text-sm text-gray-400">{issued.date}</p>
            <p className="mt-6 break-all text-xs text-gray-500">Issuer: {issued.issuer}</p>
            <p className="mt-1 break-all text-xs text-gray-500">Proof hash: {issued.hash}</p>
          </div>

          <div className="space-y-2 rounded-xl border border-white/10 p-4 text-sm">
            <p className="text-gray-400">Verify link (share this):</p>
            <p className="break-all">{issued.link}</p>
            <div className="flex gap-3 pt-1">
              <button onClick={copyLink} className="rounded-lg bg-white/10 px-3 py-1 hover:bg-white/20">
                {copied ? 'Copied!' : 'Copy link'}
              </button>
              <a
                href={explorerTx(issued.sig)}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-white/10 px-3 py-1 hover:bg-white/20"
              >
                View on Solana Explorer
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}