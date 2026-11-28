# Demo video script (target 2:30, strict maximum 3:00)

0:00-0:25 The problem
"Fake certificates are a real problem. If someone shows you a certificate from a course or a club, you cannot easily know if it is real."

0:25-0:50 About me
"I am Bekam, a third-year computer science student in Ethiopia and a frontend developer. I built ProofCert alone, because I have seen how hard it is to trust paper and PDF certificates in my own community."

0:50-1:40 Issue (live)
Show the app. Connect Phantom on Devnet. Fill name, course, date. Click Issue certificate and approve in Phantom.
"The app makes a hash of the certificate and saves it on Solana with the Memo program. No names are stored on-chain, only the hash."
Click View on Solana Explorer and point to the memo.

1:40-2:25 Verify (live)
Open the verify link. Show "Valid certificate", the issuer wallet, and the time.
"The app reads the transaction from Solana, rebuilds the hash, and compares."
Change one letter in the name in the URL and reload. Show "Not valid".

2:25-2:50 Close
"Everything runs on Solana Devnet with no backend. Next I will add a custom Anchor program with a trusted issuer registry and QR codes. Thank you."

Tips: use a full screen recording, speak slowly, test the full flow once before recording, and check the final video length is under 3:00.
