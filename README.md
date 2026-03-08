# 🚀 Mavs.ai Secure PDF Extractor by Sakshi Khalate
Node.js/Express API: Extracts PDF text (e.g., your JD!) & redacts sensitive data for GenAI/LLM safety. Built in 1-2 hours for Trainee Product Engineer pool drive.

## Why?
- Ties to JD Stack: Node/Express for APIs, security basics for AI/ML interest.
- Sample Projects Match: Validates "Business Sensitive Data" + Extracts from PDFs for LLMs.

## Setup
1. Clone repo > `npm install`
2. Add `mock.pdf` (JD content included)
3. `node app.js`
4. Visit http://localhost:3000

## Endpoints
- GET / : Welcome (your screenshot!)
- GET /health : {"status": "OK"}
- GET /extract-mock : Flags JD sensitives (see below)
- POST /extract : Upload PDF (Thunder Client)

## Demo Output (from JD Mock)
[Paste JSON above here—e.g., flagged "sensitive" 2x]

## Debug
F5 in VS Code (launch.json ready) to trace flagging.

GitHub Live: [Your repo] | Deployed: [Vercel URL]
Ready for Monday Mumbai! 💼 #MavsAI
