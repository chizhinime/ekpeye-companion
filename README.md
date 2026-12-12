# Ekpeye Companion

A community-reviewed learning companion for people learning Ekpeye. The prototype helps learners practise with approved phrases, context notes and native-speaker audio as the project grows.

## Accuracy first

- Do not invent Ekpeye translations, pronunciation or grammar.
- Only publish phrases reviewed by fluent community speakers.
- Native-speaker recordings are the pronunciation source of truth.
- If a phrase has not been reviewed, tell the learner it is not yet available.

## Project structure

- `index.html`, `styles.css`, `app.js` — responsive browser prototype.
- `backend/main.py` — FastAPI starter API.
- `schema.sql` — proposed Supabase/PostgreSQL schema and access policies.
- `requirements.txt` — Python dependencies.

## Run the frontend

Open `index.html` in a modern browser. Practice progress in this prototype is stored locally in the browser. It does not yet connect to a live database or AI service.

## Run the API

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

API docs: `http://127.0.0.1:8000/docs`

## Before public launch

1. Collect phrases from fluent Ekpeye speakers.
2. Have at least two community reviewers validate each phrase, spelling, dialect label, meaning and usage note.
3. Record audio with speaker consent and document usage rights.
4. Configure Supabase secrets as environment variables; never commit secrets.
5. Complete authentication, reviewer workflows, moderation, privacy and security testing.
6. Add retrieval-based AI only over the approved phrase collection. Never let the model generate unverified language content.

## Current status

This is an early MVP scaffold, not a production-ready language tutor. The frontend currently uses local browser storage; backend persistence, Supabase integration, audio hosting and AI retrieval remain to be implemented.
