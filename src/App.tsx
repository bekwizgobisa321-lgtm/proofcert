import { useState } from 'react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import Landing from './components/Landing'
import Issue from './components/Issue'
import Verify from './components/Verify'

type Tab = 'home' | 'issue' | 'verify'

export default function App() {
  const hasCert = new URLSearchParams(window.location.search).has('sig')
  const [tab, setTab] = useState<Tab>(hasCert ? 'verify' : 'home')

  const nav = (t: Tab) =>
    `border-b-2 pb-1 font-medium ${
      tab === t ? 'border-purple-400 text-white' : 'border-transparent text-slate-400 hover:text-white'
    }`

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div className="flex items-center gap-8">
          <button onClick={() => setTab('home')} className="font-display text-2xl font-extrabold tracking-tight">
            ProofCert
          </button>
          <nav className="flex gap-6">
            <button className={nav('issue')} onClick={() => setTab('issue')}>
              Issue
            </button>
            <button className={nav('verify')} onClick={() => setTab('verify')}>
              Verify
            </button>
          </nav>
        </div>
        <WalletMultiButton />
      </header>

      {tab === 'home' ? (
        <Landing onIssue={() => setTab('issue')} onVerify={() => setTab('verify')} />
      ) : (
        <main className="mx-auto max-w-2xl px-5 pb-16 pt-4">
          {tab === 'issue' ? <Issue /> : <Verify />}
        </main>
      )}

      <footer className="mx-auto max-w-6xl px-5 pb-8 text-sm text-slate-500">
        Running on Solana Devnet
      </footer>
    </div>
  )
}