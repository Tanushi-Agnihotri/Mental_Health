# MindWell — Mental Health Journal & AI Chatbot

A web-based mental health journaling platform with mood tracking, history, and an AI-powered supportive chatbot companion.

## Quick Start (No Install Required)

Just double-click `index.html` — it opens in your browser. That's it.

Or run a local server (recommended):
```
cd "Mental health"
python3 -m http.server 8000
```
Then open http://localhost:8000

## Features

1. **Secure User Authentication** — Sign up / Login (role-based, stored locally)
2. **Mood Tracking** — 5-point scale with emoji visualization
3. **Journal Entries** — Title, mood, tags, full reflective text
4. **Search & Filter** — Find entries by keyword or tag
5. **Dashboard Analytics** — Total entries, streak, average mood, mood trend chart
6. **AI Chatbot Companion** — Rule-based supportive responses for:
   - Anxiety / panic
   - Sadness / depression
   - Stress / burnout
   - Sleep issues
   - Crisis detection (with helpline routing)
   - Breathing & grounding exercises
7. **Mental Health Resources** — Crisis helplines, self-care tips, recommended reads

## Project Structure

```
Mental health/
├── index.html    Frontend layout (Auth + App shell)
├── style.css     Responsive UI styling
├── app.js        Auth, journal logic, dashboard, chatbot, charts
└── README.md
```

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Storage:** Browser localStorage (database)
- **Charts:** HTML5 Canvas (custom)
- **Chatbot:** Rule-based NLP with crisis detection

## Demo Flow (for presentation)

1. **Sign up** with name, email, password
2. **Dashboard** — shows stats, mood chart, daily quote
3. **New Journal** → pick mood → write thoughts → add tags → save
4. **My Entries** — search past entries, view, delete
5. **AI Chatbot** — try "I feel anxious" or click suggestion chips
6. **Resources** — show crisis helplines

## Team

- Shipra Verma (2201220100150)
- **Project Guide:** Er. Akhansha Pandey
- **Project Coordinator:** Er. Aayush Singh
