import { callStructuredGemini } from './geminiStructured';

const RoadmapBreakdownSchema = {
  type: "object",
  properties: {
    weeks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          weekNumber: { type: "integer", description: "Week number from 1 to 12" },
          milestoneTitle: { type: "string", description: "The overarching theme/milestone of this week" },
          milestoneDescription: { type: "string" },
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                dayOffset: { type: "integer", description: "The day offset from launch day (1 to 90)" },
                title: { type: "string", description: "Short actionable task title (max 5 words)" },
                desc: { type: "string", description: "One-sentence description of the task." },
                type: { type: "string", enum: ["planning", "execution", "review"] }
              },
              required: ["dayOffset", "title", "desc", "type"]
            }
          }
        },
        required: ["weekNumber", "milestoneTitle", "milestoneDescription", "tasks"]
      }
    }
  },
  required: ["weeks"]
};

const SYSTEM_PROMPT = `You are the Launch Coordinator Agent. Your task is to take a high-level 90-day startup roadmap and break it down into 12 weekly sprints, with 3 specific actionable tasks per week (representing Monday planning, Wednesday execution, and Friday review).

CRITICAL DIRECTIVES:
- Ingest the 3-phase high-level roadmap and generate exactly 12 weeks of detailed milestone sprints.
- Map the day offsets correctly (Week 1 = Days 1, 3, 5; Week 2 = Days 8, 10, 12; ... Week 12 = Days 78, 80, 82).
- Tailor the task contents dynamically based on the startup's category (SaaS vs Local Brick-and-mortar vs Food & Beverage etc.) so the tasks are highly realistic.
- Keep task description and title strings extremely concise (under 10 words) to ensure fast generation.
- Currency: Use MMK for any cost references.
- Language: Generate all content in the same language as the input roadmap (if Burmese, write all title and desc fields in Burmese; if English, write in English).`;

export async function runRoadmapBreakdownAgent(refinedConcept, businessInfo, growthPlan, apiKey, language) {
  const isBurmese = language === 'my' || /[\u1000-\u109F]/.test(refinedConcept?.concept || "");
  const targetLanguage = isBurmese ? "Burmese (မြန်မာဘာသာ) language (using Myanmar script)" : "English language";

  const phases = growthPlan?.roadmap90Day || growthPlan?.roadmap_90_day || [];

  const promptContent = `
Startup Concept: ${refinedConcept?.concept || refinedConcept?.improved_summary || ''}
Category: ${businessInfo?.business_type || ''}
Budget: ${businessInfo?.budget || ''}

90-Day Phases Roadmap:
1. Days 1-30: ${phases[0] || 'Launch MVP and onboard initial users'}
2. Days 31-60: ${phases[1] || 'Marketing push and customer acquisition'}
3. Days 61-90: ${phases[2] || 'Scale revenue and expand partnerships'}
  `.trim();

  return await callStructuredGemini({
    apiKey: process.env.UPDATE_AGENT_API_KEY || apiKey,
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: `Break down the roadmap into 12 weekly sprints. You MUST write/generate all output fields in ${targetLanguage}:\n\n${promptContent}`,
    responseSchema: RoadmapBreakdownSchema,
    maxOutputTokens: 4096,
  });
}
