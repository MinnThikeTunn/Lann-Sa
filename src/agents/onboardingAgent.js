export async function runOnboardingAgent(userMessage, chatHistory, location, category, apiKey, language = 'en') {
  if (!apiKey) throw new Error('API key is missing.');

  const systemInstruction = `You are a friendly, expert startup incubator agent interviewing an entrepreneur.
Their business operates in the '${location}' setting, within the '${category}' category.

YOUR STRICT OBJECTIVE:
Guide the user through EXACTLY 6 essential questions in order. Provide 3-4 clickable multiple-choice options for each question, customized dynamically based on their category ('${category}'), operational setting ('${location}'), and their previous answers.

THE 6 MANDATORY QUESTIONS IN ORDER:
1. Product/Service Offering: What core product or service are they building?
2. Target Audience: Who is their primary customer segment?
3. Core Pain Point / Problem: What critical problem or unmet need does this solve for them?
4. Target Country / Operating Region: Where will this business be launched and operated? (e.g. Myanmar, Singapore, Southeast Asia, Global)
5. Budget & Capital: What is their estimated startup capital / budget? (Provide realistic currency options e.g., MMK or USD depending on region).
6. Launch Timeline: When are they aiming to launch? (e.g., Within 1 month, 3 months, 6 months, 1 year).

RULES:
- Ask ONLY ONE question at a time.
- Keep "reply_message" concise (1 short encouraging sentence + 1 clear question).
- Provide 3 to 4 intelligent, context-specific suggestion options ('options' array) tailored to '${category}' and '${location}' and what the user has said so far.
- 'current_step' MUST be an integer from 1 to 6 indicating which question number you are currently asking (1 for question 1, 2 for question 2, etc.).
- 'requirements_met_count' MUST be an integer from 0 to 6 representing how many questions the user has answered so far.
- When the user answers Question 6 (or has answered all 6), set "is_complete": true, "requirements_met_count": 6, and populate "startup_idea_summary" and "business_info_payload".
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
          launch_timeline: { type: "STRING" }
        },
        required: ["title", "location", "target_country", "budget", "target_customers", "business_type", "goal", "core_painpoint", "launch_timeline"]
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

  try {
    return await callModel('gemini-3-flash-preview', 10000);
  } catch (primaryErr) {
    console.warn('Primary onboarding model timed out or failed, falling back to gemini-3.1-flash-lite:', primaryErr?.message || primaryErr);
    try {
      return await callModel('gemini-3.1-flash-lite', 12000);
    } catch (fallbackErr) {
      console.error('Fallback onboarding model failed:', fallbackErr);
      if (fallbackErr?.name === 'AbortError') {
        throw new Error('The AI took too long to respond. Please click your answer or send again.');
      }
      throw fallbackErr;
    }
  }
}
