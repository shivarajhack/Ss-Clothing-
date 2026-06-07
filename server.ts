/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { SS_CONFIG } from './src/config';

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;

if (geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY' && geminiApiKey.trim() !== '') {
  console.log('✅ GEMINI_API_KEY loaded. AI features active.');
} else {
  console.log('⚠️ WARNING: GEMINI_API_KEY not configured. AI features will return fallback responses.');
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
let aiClient: GoogleGenAI | null = null;

if (geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY' && geminiApiKey.trim() !== '') {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// ---------------------- Gemini AI API endpoints ----------------------

// 1. Customer AI Style Advisor
app.post('/api/gemini/advisor', async (req, res) => {
  const { message, history, catalog } = req.body;

  if (!aiClient) {
    return res.status(200).json({
      text: `👋 I'm the ${SS_CONFIG.storeName} AI Stylist! I was unable to connect to our smart thinking neural core because the store's API configuration is resting (GEMINI_API_KEY is not configured yet). However, I can suggest you look into the Classic Over-Sized Tee or Tulip Dress in our active collection!`
    });
  }

  try {
    const catalogSnippet = catalog && Array.isArray(catalog)
      ? `Our active ${SS_CONFIG.storeName} stock catalog is: ${JSON.stringify(catalog.map(p => ({
          name: p.name,
          category: p.category,
          price: `₹${p.price}`,
          desc: p.description,
          sizesAvailable: Object.keys(p.sizes).filter(s => p.sizes[s] > 0).join(', ')
        })))}`
      : `${SS_CONFIG.storeName} offers high-quality, trendy, affordable Men's and Women's clothing.`;

    const systemInstruction = 
      `You are the official visual fashion stylist and style wizard of "${SS_CONFIG.storeName}" store. Creative, friendly, helpful, and deeply knowledgeable about styles (ethnic, casual, retro, trendy, formal).
      Your responses must be beautiful and formatted in crisp Markdown.
      Use Indian currency (Rs. or ₹) in references since we operate in India.
      Always try to reference specific clothing items from the catalog matching user requests (e.g. recommend "Meadow Floral Dress" for picnics or casual dates).
      Suggest matches (e.g. style a tee with comfy cargos).
      Keep descriptions brief, atmospheric, and glamorous. Do not mention system-level code or keys.`;

    const contents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];

    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        const role = msg.role === 'model' || msg.role === 'ai' ? 'model' : 'user';
        if (msg.text) {
          contents.push({
            role: role,
            parts: [{ text: msg.text }]
          });
        }
      });
    }

    // Clean leading model turns to avoid API error since standard Gemini requires first turn to be 'user'
    while (contents.length > 0 && contents[0].role === 'model') {
      contents.shift();
    }

    // Append the current user message at the end
    contents.push({
      role: 'user',
      parts: [{ text: `${catalogSnippet}\n\nUser request: ${message}` }]
    });

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Stylist Error:', error);
    res.status(500).json({ error: error?.message || 'Error communicating with AI Stylist' });
  }
});

// 2. Admin Assistant AI Tools
app.post('/api/gemini/analyst', async (req, res) => {
  const { prompt, context } = req.body;

  if (!aiClient) {
    return res.status(200).json({
      text: "📊 Inventory Analyzer Response: System running locally. (Configure GEMINI_API_KEY in secrets to unlock smart deep analytic insights, pricing guides, and high-conversion description writes!)"
    });
  }

  try {
    const systemInstruction = 
      `You are the virtual Business Analyst and Operations Specialist for ${SS_CONFIG.storeName}. You speak directly to the shop owner, offering analytical advice, marketing copy, and smart decisions.
      Your recommendations must be extremely actionable, numbers-driven, and brief. No fluff. Give clear predictions, reorder suggestions, and pricing advice. Include formatted bullet points.`;

    const contents = [
      { role: 'user', parts: [{ text: `Data Context: ${JSON.stringify(context)}\n\nPrompt: ${prompt}` }] }
    ];

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Analyst Error:', error);
    res.status(500).json({ error: error?.message || 'Error communicating with Analyst' });
  }
});


// ---------------------- Dev / Prod static serving ----------------------

if (process.env.NODE_ENV !== 'production') {
  // Vite dev middleware setting
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  }).then((vite) => {
    app.use(vite.middlewares);
    console.log('Vite server mounted.');
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  // Serve single page application
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`${SS_CONFIG.storeName} Server running on port ${PORT}`);
});
