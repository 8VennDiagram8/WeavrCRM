import type { VercelRequest, VercelResponse } from '@vercel/node'

const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || ''

interface GeminiMessage { role: 'user' | 'assistant'; content: string }

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!GEMINI_API_KEY) return res.status(500).json({ error: 'Gemini API key is not configured' })

  const { messages, systemPrompt } = (req.body ?? {}) as { messages?: GeminiMessage[]; systemPrompt?: string }
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Messages are required' })
  }

  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const body = {
    contents,
    systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
    generationConfig: { temperature: 0.8, topP: 0.95, maxOutputTokens: 1024 },
  }

  let lastError = 'All Gemini models are currently unavailable'
  for (const model of MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
      )
      if (!response.ok) {
        const detail = await response.text()
        lastError = `${model}: ${response.status} ${detail.slice(0, 120)}`
        continue
      }
      const data = await response.json()
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (text) return res.status(200).json({ text, model })
      lastError = `${model}: empty response`
    } catch (err) {
      lastError = `${model}: ${err instanceof Error ? err.message : 'request failed'}`
    }
  }

  return res.status(503).json({ error: lastError })
}
