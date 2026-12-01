export interface GeminiMessage { role: 'user' | 'assistant'; content: string }

export async function askGemini(messages: GeminiMessage[], systemPrompt: string): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, systemPrompt }),
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new Error(payload?.error || 'Gemini request failed')
  }
  const data = await response.json()
  return data?.text || 'I could not generate a response right now.'
}
