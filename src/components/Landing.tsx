import { useEffect, useState } from "react";
import { canonical, sha256Hex } from "../lib/cert";

const ORIGINAL = {
  id: "demo-0001",
  name: "Hana Bekele",
  course: "Intro to Web3 Workshop",
  date: "2026-11-28",
};
const ISSUER = "demo-issuer";

const short = (h: string) => (h ? `${h.slice(0, 8)}…${h.slice(-6)}` : "…");

const steps = [
  {
    title: "Issue",
    text: "Enter the name, the course, and the date. Sign once with your wallet.",
  },
  {
    title: "Save the proof",
    text: "Only a fingerprint of the certificate goes on Solana. No names are stored on-chain.",
  },
  {
    title: "Check anywhere",
    text: "Share the link. Anyone can see in seconds if the certificate is real.",
  },
];

export default function Landing({
  onIssue,
  onVerify,
}: {
  onIssue: () => void;
  onVerify: () => void;
}) {
  const [name, setName] = useState(ORIGINAL.name);
  const [saved, setSaved] = useState("");
  const [current, setCurrent] = useState("");

  useEffect(() => {
    sha256Hex(canonical(ORIGINAL, ISSUER)).then(setSaved);
  }, []);

  useEffect(() => {
    sha256Hex(canonical({ ...ORIGINAL, name }, ISSUER)).then(setCurrent);
  }, [name]);

  const ready = saved !== "" && current !== "";
  const valid = ready && saved === current;

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Prove a certificate is real in seconds.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-300">
            Clubs, schools, and trainers save a fingerprint of each certificate
            on Solana. Anyone can check it. Change a single letter and the proof
            breaks.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={onIssue}
              className="rounded-lg bg-purple-400 px-6 py-3 font-semibold text-[#1b2038] hover:bg-purple-300"
            >
              Issue a certificate
            </button>
            <button
              onClick={onVerify}
              className="rounded-lg border border-white/25 px-6 py-3 font-semibold hover:bg-white/10"
            >
              Verify a certificate
            </button>
          </div>
        </div>

        <div>
          <div className="relative">
            <div className="rotate-[-1.5deg] rounded-sm bg-[#f1ead8] p-3 text-[#1b2038] shadow-2xl shadow-black/60 motion-reduce:rotate-0">
              <div className="border-2 border-[#1b2038]/70 p-1.5">
                <div className="border border-[#1b2038]/40 px-6 py-10 text-center sm:px-10">
                  <p className="font-serif text-sm italic text-[#1b2038]/70">
                    Certificate of completion
                  </p>
                  <p className="mt-7 font-serif text-sm">This certifies that</p>
                  <input
                    aria-label="Student name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    spellCheck={false}
                    className="mt-2 w-full border-b border-dashed border-[#1b2038]/40 bg-transparent pb-1 text-center font-serif text-4xl font-semibold outline-none focus:border-[#9a6410]"
                  />
                  <p className="mt-7 font-serif text-sm">has completed</p>
                  <p className="mt-1 font-serif text-xl">{ORIGINAL.course}</p>
                  <p className="mt-7 font-serif text-sm text-[#1b2038]/70">
                    {ORIGINAL.date}
                  </p>
                </div>
              </div>
            </div>

            {ready && (
              <div
                key={valid ? "ok" : "bad"}
                className={`stamp absolute -bottom-10 -right-2 flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-double text-center font-display font-bold text-white shadow-xl shadow-black/50 ${
                  valid
                    ? "border-emerald-200 bg-emerald-700"
                    : "border-red-200 bg-red-700"
                }`}
              >
                <span className="text-2xl leading-none">
                  {valid ? "✓" : "✗"}
                </span>
                <span className="mt-1 text-sm">
                  {valid ? "Valid" : "Altered"}
                </span>
              </div>
            )}
          </div>

          <div className="mt-16 space-y-3 text-sm">
            <p className="text-slate-300">
              Try it: change one letter in the name. The fingerprint changes
              completely.
            </p>
            <p>
              <span className="text-slate-400">Saved on Solana </span>
              <span className="font-mono text-slate-200">{short(saved)}</span>
            </p>
            <p>
              <span className="text-slate-400">This certificate </span>
              <span
                className={`font-mono ${valid ? "text-emerald-400" : "text-red-400"}`}
              >
                {short(current)}
              </span>
            </p>
            {name !== ORIGINAL.name && (
              <button
                onClick={() => setName(ORIGINAL.name)}
                className="text-purple-300 underline underline-offset-4"
              >
                Put the original name back
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-3xl font-bold tracking-tight">
            How it works
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t-2 border-purple-400 pt-4">
                <span className="font-display text-5xl font-extrabold text-purple-400">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold">
                  {s.title}
                </h3>
                <p className="mt-2 max-w-xs leading-relaxed text-slate-300">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
