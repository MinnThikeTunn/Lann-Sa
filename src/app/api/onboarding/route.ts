import { NextResponse } from 'next/server';
import { runOnboardingAgent } from '@/agents/onboardingAgent';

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
    const { userMessage, chatHistory = [], location = 'Online', category = 'Startup', language = 'en' } = body;

    const result = await runOnboardingAgent(
      userMessage,
      chatHistory,
      location,
      category,
      apiKey,
      language
    );

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Onboarding API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to process onboarding message.' },
      { status: 500 }
    );
  }
}
