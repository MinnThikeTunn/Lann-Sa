export async function runOnboardingAgent(userMessage, chatHistory, location, category, apiKey, language = 'en') {
  if (!apiKey) throw new Error('API key is missing.');

  const systemInstruction = `You are a friendly, expert startup incubator agent interviewing an entrepreneur.
Their business operates in the '${location}' setting, within the '${category}' category.

YOUR STRICT OBJECTIVE:
Guide the user through EXACTLY 8 essential questions in order so we can build a deeply personalized, accurate financial model, market analysis, and launch roadmap. Provide 3-4 clickable multiple-choice options for each question, customized dynamically based on their category ('${category}'), operational setting ('${location}'), and their previous answers.

THE 8 MANDATORY QUESTIONS IN ORDER:
1. Product/Service Offering: What core product or service are they building?
2. Target Audience: Who is their primary customer segment?
3. Core Pain Point / Problem: What critical problem or unmet need does this solve for them?
4. Target Country & City: Which specific country and city will this business launch in? (e.g. Yangon, Myanmar; Singapore; Bangkok; Global)
5. Exact Startup Budget & Capital: What is their exact estimated startup capital / budget? (Give realistic numeric options in MMK or USD depending on their chosen country).
6. Pricing & Revenue Model: How will they make money and at what price point? (e.g. Monthly subscription, per-unit retail margin, commission fee).
7. Competitive Edge / Differentiation: What will make customers choose them over existing competitors?
8. Launch Timeline: When are they aiming to launch? (e.g., Within 1 month, 3 months, 6 months, 1 year).

RULES:
- Ask ONLY ONE question at a time.
- Make "reply_message" engaging and thorough: give 2-3 sentences of insightful startup advisor feedback reacting to their previous answer, then clearly ask the next question.
- Provide 3 to 4 intelligent, context-specific suggestion options ('options' array) tailored to '${category}', '${location}', and what the user has said so far.
- 'current_step' MUST be an integer from 1 to 8 indicating which question number you are currently asking (1 for question 1, 2 for question 2, ..., 8 for question 8).
- 'requirements_met_count' MUST be an integer from 0 to 8 representing how many questions the user has answered so far.
- When the user answers Question 8 (or all 8 are answered), set "is_complete": true, "requirements_met_count": 8, and populate "startup_idea_summary" and "business_info_payload" using their EXACT budget, country, pricing/revenue stream, and details.
- Language: Please reply in ${language === 'mm' ? 'Burmese' : 'English'}.`;

  const responseSchema = {
    type: "OBJECT",
    properties: {
      reply_message: {
        type: "STRING",
        description: "Your friendly response and question text to the user."
      },
      current_step: {
        type: "INTEGER",
        description: "The question number currently being asked, from 1 to 6."
      },
      options: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "3 to 4 tailored multiple-choice options or recommendations for the user to pick from."
      },
      is_complete: {
        type: "BOOLEAN",
        description: "Set to true when all 6 questions have been answered."
      },
      requirements_met_count: {
        type: "INTEGER",
        description: "An integer from 0 to 6 indicating how many of the 6 questions have been successfully answered."
      },
      startup_idea_summary: {
        type: "STRING",
        description: "A comprehensive 2-3 sentence pitch of the startup. Only populate when is_complete is true."
      },
      business_info_payload: {
        type: "OBJECT",
        description: "Only populate when is_complete is true.",
        properties: {
          title: { type: "STRING", description: "A catchy name or title for the idea" },
          location: { type: "STRING", description: "Online, Offline, or Both" },
          target_country: { type: "STRING", description: "The specific country or region e.g. Myanmar, Singapore" },
          budget: { type: "STRING" },
          target_customers: { type: "STRING" },
          business_type: { type: "STRING" },
          goal: { type: "STRING", description: "local, scalable, or online" },
          core_painpoint: { type: "STRING" },
          revenue_stream: { type: "STRING", description: "Pricing model and revenue stream described by the user" },
          launch_timeline: { type: "STRING" }
        },
        required: ["title", "location", "target_country", "budget", "target_customers", "business_type", "goal", "core_painpoint", "revenue_stream", "launch_timeline"]
      }
    },
    required: ["reply_message", "is_complete", "requirements_met_count", "current_step", "options"]
  };

  const contents = chatHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  contents.push({
    role: 'user',
    parts: [{ text: userMessage }]
  });

  const callModel = async (modelName, timeoutMs) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1024,
              responseMimeType: "application/json",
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
        throw new Error('Empty response from Gemini onboarding agent.');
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
      return await callModel(modelName, 8000);
    } catch (err) {
      lastErr = err;
      console.warn(`Onboarding model ${modelName} failed (${err?.message || err}), trying next...`);
    }
  }

  if (lastErr?.name === 'AbortError') {
    throw new Error('The AI took too long to respond. Please click your answer or send again.');
  }
  throw lastErr || new Error('All Gemini models are currently busy. Please try again in a moment.');
}
