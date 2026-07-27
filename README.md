# 🧬 BioHubCloud - Global Bioinformatics Platform

**BioHubCloud** is a powerful, modular Python backend + beautiful frontend for genomic data analysis, protein translation, and a specialized Bio-AI assistant.

## Project Structure (cPanel Ready)

```
/home/username/
├── biohub_backend/          ← Python backend (outside public_html)
│   ├── app.py
│   ├── logic.py
│   ├── ai_engine.py
│   ├── requirements.txt
│   └── models/
├── public_html/             ← Frontend
│   ├── index.html
│   ├── dashboard.html
│   ├── ai-assistant.html
│   └── assets/
├── logs/
└── test.py
```

## Features Implemented

- ✅ DNA/RNA/Protein sequence parsing & analysis
- ✅ GC Content, Molecular Weight, Translation
- ✅ Clean JSON output
- ✅ Input sanitization & validation
- ✅ Bio-AI Assistant (Gemini + NCBI + UniProt)
- ✅ Multi-key rotation support
- ✅ Professional scientific UI/UX

## Quick Start (Local)

```bash
cd biohub_backend
pip install -r requirements.txt
python app.py
```

## API Endpoints

- `POST /api/analyze` — Sequence analysis
- `POST /api/ai-chat` — Bio-AI chat (future)

## Deployment

Upload `biohub_backend/` outside `public_html` and use cPanel Python App.

---

**BioHubCloud** — Making advanced bioinformatics accessible to everyone.