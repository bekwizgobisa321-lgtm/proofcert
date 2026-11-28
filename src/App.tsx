import { useState } from 'react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import Issue from './components/Issue'
import Verify from './components/Verify'

export default function App() {
  const hasCert = new URLSearchParams(window.location.search).has('sig')
  const [tab, setTab] = useState<'issue' | 'verify'>(hasCert ? 'verify' : 'issue')

  const tabClass = (t: string) =>
    `rounded-lg px-4 py-2 ${tab === t ? 'bg-purple-600' : 'bg-white/10 hover:bg-white/20'}`

  return (
    <div className="mx-auto max-w-2xl p-4">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ProofCert</h1>
          <p className="text-sm text-gray-400">Certificates anyone can check on Solana</p>
        </div>
        <WalletMultiButton />
      </header>

      <div className="mb-6 flex gap-3">
        <button className={tabClass('issue')} onClick={() => setTab('issue')}>
          Issue
        </button>
        <button className={tabClass('verify')} onClick={() => setTab('verify')}>
          Verify
        </button>
      </div>

      {tab === 'issue' ? <Issue /> : <Verify />}

      <footer className="mt-10 text-center text-xs text-gray-500">
        Running on Solana Devnet
      </footer>
    </div>
  )
}
