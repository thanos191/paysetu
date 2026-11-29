# Saarthi Assistant App (`JharPay`)

A voice-and-chat guided digital payments, travel, groceries, and banking web application built for users with low digital literacy.

## Features Implemented
- **Three Languages**: `हिंदी` (Hindi), `English`, and `Hinglish`, switchable in one tap from the Saarthi panel.
- **Google Assistant–Style Multi-Turn Chat & Voice**:
  - Scrollable conversation thread showing every user turn and Saarthi step-by-step reply.
  - Patient continuous microphone capture (`continuous: true`, `interimResults: true`) with live speech preview, TTS interruption cancellation before listening, manual Stop & Send toggle, and clear permission/no-speech feedback.
  - Tappable quick-reply chips for common actions and follow-up choices.
- **Meaning-Based Natural Language Understanding (`src/nlu.ts`)**:
  - Understands intent and entities from natural phrasing across Hindi, English, and Hinglish without exact keyword matching (e.g., `"mujhe mumbai jana hai"` automatically detects Travel + destination `Mumbai`, `"light ka paisa dena hai"` detects Electricity bill, `"ghar me atta khatam ho gaya"` detects Wheat flour in Groceries, `"dost ko 500 bhejne hai"` detects Bank transfer + amount).
- **Green Step-by-Step Visual Guidance & Wrong-Click Recovery**:
  - Highlights only the required button or input in **green** (`.voice-found` + `.green-indicator`) one step at a time until completion.
  - Detects accidental clicks on wrong buttons/screens, explains in the active language, highlights the **Back / Cancel** button in green, and re-prompts the required green button once back on track.
- **Silent When Browsing or Typing Manually**:
  - Stays silent on initial load and during manual clicks when no Saarthi flow is active, and stays silent while typing manually into app form fields.

## Project Structure
- `src/App.tsx`: Main JharPay UI screens (`HOME`, `BILL_PAYMENT`, `TRAVEL`, `SHOPPING`, `BANK`), Google Assistant–style Saarthi panel, continuous speech recognition, and click/navigation handling.
- `src/nlu.ts`: Semantic intent scoring, entity extraction (cities, bills, groceries, UPI/phone/amount), localized UI copy, and step-by-step guidance state machine.
- `src/App.css`: App layout, responsive side-by-side desktop positioning when Saarthi is open, chat bubbles, quick chips, and green highlight animations.
- `package.json`: Vite + React 19 + TypeScript + Lucide icons + oxlint.

## Commands
```bash
npm ci
npm run dev
npm run lint
npm run build
```
