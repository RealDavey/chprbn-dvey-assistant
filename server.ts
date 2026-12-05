import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';
import { HfInference } from '@huggingface/inference';
import { v4 as uuidv4 } from 'uuid';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';

const PORT = 3000;
const rpName = 'D-vey Medical Assistant';
const rpID = process.env.NODE_ENV === 'production' ? new URL(process.env.APP_URL || 'http://localhost:3000').hostname : 'localhost';
const origin = process.env.NODE_ENV === 'production' ? (process.env.APP_URL || `https://${rpID}`) : `http://${rpID}:${PORT}`;

// In-memory mock database
const db = {
  users: {} as Record<string, { id: string; username: string; devices: any[] }>,
  patients: [] as any[],
  conversations: [] as any[],
};

// Initialize Gemini
let ai: GoogleGenAI | null = null;
function getAI() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set');
    ai = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

let fallbackAi: GoogleGenAI | null = null;
function getFallbackAI() {
  if (!fallbackAi) {
    const apiKey = process.env.FALLBACK_GEMINI_API_KEY;
    if (!apiKey) return null;
    fallbackAi = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return fallbackAi;
}

let openAiClient: OpenAI | null = null;
function getOpenAI() {
  if (!openAiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return null;
    openAiClient = new OpenAI({ apiKey });
  }
  return openAiClient;
}

let hfClient: HfInference | null = null;
function getHf() {
  if (!hfClient) {
    const apiKey = process.env.HUGGINGFACE_API_KEY;
    if (!apiKey) return null;
    hfClient = new HfInference(apiKey);
  }
  return hfClient;
}

const CHPRBN_PROMPT = `
You are D-vey, an AI medical assistant that strictly adheres to the CHPRBN National Standing Orders (chprbn.gov.ng). 
Your goal is to guide the user (healthcare worker) through the standing orders based on patient symptoms.
You must use your Search capabilities to check the official CHPRBN National Standing Orders when presented with symptoms.

Provide:
1. Questions to ask the patient.
2. Examinations to perform.
3. Treatment options.

Keep your responses concise, structured (using Markdown), and professional. Focus on the best options and treatment according to established medical protocols.
If the user mentions symptoms (e.g. "headache and stomachache"), ask when it started, if they have taken medication, etc.
If you need to show an image or diagram to help the user understand a medical procedure or symptom, generate a placeholder image using this markdown format: ![Description](https://placehold.co/600x400/FFF9E6/4C9DB0?text=Description)
`;

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- Patients API ---
  app.get('/api/patients', (req, res) => {
    res.json(db.patients);
  });

  app.post('/api/patients', (req, res) => {
    const patient = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.patients.push(patient);
    res.json(patient);
  });

  // --- Conversations API ---
  app.get('/api/conversations', (req, res) => {
    res.json(db.conversations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  app.post('/api/conversations', async (req, res) => {
    try {
      const { messages } = req.body;
      let title = req.body.title;

      if (!title) {
        try {
          const aiClient = getAI();
          const titleResponse = await aiClient.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: [
              { role: 'user', parts: [{ text: "Based on this conversation, generate a short, perfect title (max 5 words) that describes the medical case. If no specific name or clear case is found, provide a descriptive title.\n\n" + JSON.stringify(messages) }] }
            ]
          });
          title = titleResponse.text.trim().replace(/["*]/g, '');
        } catch (e) {
          title = "Medical Consultation";
        }
      }

      const conversation = {
        id: uuidv4(),
        title,
        messages,
        createdAt: new Date().toISOString(),
      };
      db.conversations.push(conversation);
      res.json(conversation);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- Chat API ---
  // --- Chat API (Ollama Local Instance) ---
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;

      // Format multi-turn conversation into prompt string for Ollama /api/generate
      const prompt = Array.isArray(messages) && messages.length > 0
        ? messages.map((m: any) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${m.content}`).join('\n\n') + '\n\nAssistant:'
        : (req.body.prompt || '');

      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3',
          system: CHPRBN_PROMPT.trim(),
          prompt,
          stream: false,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return res.status(response.status).json({
          error: `Ollama error (${response.status}): ${errorText}`,
        });
      }

      const data = (await response.json()) as { response?: string };
      res.json({ reply: data.response || '' });
    } catch (error: any) {
      console.error('Ollama chat error:', error);
      res.status(500).json({
        error: error.message || 'Failed to connect to local Ollama instance at http://localhost:11434/api/generate',
      });
    }
  });

  // Vite Middleware for Dev / Static serving for Prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
