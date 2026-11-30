/**
 * Fast, reliable structured JSON invocation against Gemini REST API.
 * Uses thinkingBudget: 0 for low latency (1-3s) and automatically falls back
 * from gemini-3-flash-preview to gemini-3.1-flash-lite if needed.
 */
export async function callStructuredGemini({
  apiKey,
  systemPrompt,
  userPrompt,
  responseSchema,
  maxOutputTokens = 2048,
  temperature = 0.7,
}) {
  const key =
    apiKey ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_API_KEY;

  if (!key) {
    throw new Error('GOOGLE_API_KEY is missing.');
  }

  const invokeModel = async (modelName, timeoutMs) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature,
              maxOutputTokens,
              responseMimeType: 'application/json',
              responseSchema,
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
        }
      );
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `Gemini API returned ${res.status}`);
      }

      const data = await res.json();
      const textOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textOutput) {
        throw new Error(`Empty response from ${modelName}`);
      }

      return JSON.parse(textOutput);
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  };

  const models = [
    'gemini-3-flash-preview',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash',
    'gemini-3.5-flash',
    'gemini-flash-latest',
  ];

  let lastErr = null;
  for (const modelName of models) {
    try {
      return await invokeModel(modelName, 8000);
    } catch (err) {
      lastErr = err;
      console.warn(`Gemini model ${modelName} failed (${err?.message || err}), trying next model...`);
    }
  }

  throw lastErr || new Error('All Gemini models are currently busy. Please try again in a moment.');
}
