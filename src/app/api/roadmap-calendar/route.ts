import { NextResponse } from 'next/server';
import { runRoadmapBreakdownAgent } from '@/agents/roadmapBreakdownAgent';
import { runCalendarUpdateAgent } from '@/agents/calendarUpdateAgent';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GOOGLE_API_KEY is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { action = 'breakdown', refinedConcept, businessInfo, growthPlan, language = 'en', userPrompt, currentMilestones } = body;

    if (action === 'update') {
      const result = await runCalendarUpdateAgent(userPrompt, currentMilestones || [], apiKey, language);
      return NextResponse.json(result);
    }

    const result = await runRoadmapBreakdownAgent(refinedConcept, businessInfo, growthPlan, apiKey, language);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Roadmap calendar API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process roadmap calendar request.' },
      { status: 500 }
    );
  }
}
