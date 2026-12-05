# D-vey — CHPRBN Clinical AI Assistant

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-brightgreen.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Ollama](https://img.shields.io/badge/AI-Ollama%20(Llama3)-orange.svg)](https://ollama.ai/)

**D-vey** is an AI-powered clinical decision-support and patient record management assistant designed for healthcare practitioners, strictly adhering to the **Community Health Practitioners Registration Board of Nigeria (CHPRBN) National Standing Orders** ([chprbn.gov.ng](https://chprbn.gov.ng)).

---

## 📋 Features

- 🩺 **Standing Orders Clinical Guide**: Guides community health practitioners through structured clinical protocols:
  - Critical questions to ask the patient (onset, severity, history).
  - Physical examinations to conduct.
  - Standardized treatment regimens and referral indicators per CHPRBN protocols.
- 🦙 **Local LLM Integration (Ollama)**: Chat queries are processed locally via Ollama (`http://localhost:11434/api/generate`) running `llama3` with zero external data leakage.
- 🔄 **Multi-Provider AI Fallback Support**: Configurable fallback routes for Gemini (`@google/genai`), OpenAI (`gpt-4o-mini`), and Hugging Face (`meta-llama/Llama-3.2-3B-Instruct`).
- 📁 **Patient Records Management**: Register, search, and manage patient profiles, vital signs, primary symptoms, standing order diagnoses, and treatment notes.
- 💬 **Session History & Auto-Titling**: Automatically summarizes and stores clinical consultations with case-descriptive titles.
- 🔐 **Nexus Authorization (Firebase Auth)**: Authentication supporting Email/Password and Google Sign-In.
- 📱 **Responsive Mobile-First UI**: Optimized for healthcare workers in clinical and field environments, featuring clean Tailwind CSS styling and smooth motion transitions.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React, Motion, React Markdown (`remark-gfm`).
- **Backend**: Node.js, Express, TypeScript (`tsx`).
- **AI Core**: Ollama (`llama3`), Google GenAI SDK (`@google/genai`), OpenAI SDK, Hugging Face Inference SDK.
- **Authentication**: Firebase Authentication (Email/Password & Google Provider).

---

## 🚀 Getting Started

### Prerequisites

1. **Node.js**: `v20.x` or higher and `npm`.
2. **Ollama**: Install [Ollama](https://ollama.ai/) and pull the `llama3` model:
   ```bash
   ollama pull llama3
   ollama serve
   ```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/RealDavey/chprbn-dvey-assistant.git
   cd chprbn-dvey-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` to supply any optional cloud AI fallback keys or Firebase credentials:
   ```env
   # Local Ollama is used by default at http://localhost:11434/api/generate
   # Optional Fallback Providers:
   GEMINI_API_KEY=""
   OPENAI_API_KEY=""
   HUGGINGFACE_API_KEY=""

   # Optional Firebase Nexus Auth:
   VITE_FIREBASE_API_KEY=""
   VITE_FIREBASE_AUTH_DOMAIN=""
   VITE_FIREBASE_PROJECT_ID=""
   VITE_FIREBASE_STORAGE_BUCKET=""
   VITE_FIREBASE_MESSAGING_SENDER_ID=""
   VITE_FIREBASE_APP_ID=""
   ```

### Development

Start the development server (runs Express and Vite concurrently on port 3000):

```bash
npm run dev
```

Open your browser at `http://localhost:3000`.

### Production Build

```bash
# Build the client bundle and server bundle
npm run build

# Start the production server
npm start
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/chat` | Sends multi-turn chat messages to Ollama (`llama3`) using the CHPRBN standing orders prompt. |
| `GET` | `/api/patients` | Retrieves all registered patient records. |
| `POST` | `/api/patients` | Creates a new patient record with medical history and vitals. |
| `GET` | `/api/conversations` | Lists past consultation sessions. |
| `POST` | `/api/conversations` | Stores a completed consultation with auto-generated case title. |

---

## 📂 Project Structure

```text
├── src/
│   ├── components/
│   │   ├── ChatInterface.tsx    # Interactive CHPRBN clinical AI chat
│   │   ├── Login.tsx            # Nexus Authorization sign-in portal
│   │   └── PatientRecords.tsx   # Patient management & clinical records
│   ├── context/
│   │   └── AuthContext.tsx      # Firebase auth provider & state
│   ├── lib/
│   │   └── firebase.ts          # Firebase client initialization
│   ├── App.tsx                  # Main layout & navigation
│   ├── main.tsx                 # React entry point
│   ├── types.ts                 # TypeScript interfaces
│   └── index.css                # Global styles (Tailwind CSS v4)
├── server.ts                    # Express server, Ollama API, and Vite SSR/middleware
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ⚠️ Medical Disclaimer

*D-vey is intended to serve as a clinical guidance tool for trained community health personnel in conjunction with official CHPRBN National Standing Orders. It does not replace formal clinical assessment or emergency medical judgment.*

---

## 📄 License

ISC License.
