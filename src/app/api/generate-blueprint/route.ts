import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@/db';
import {
  agentRefinements,
  agentMarketResearch,
  agentFinanceModels,
  agentBrandPackages,
  agentDigitalPresence,
  agentGrowthPlans,
  agentBusinessPlans,
} from '@/db/schema';
import {
  runRefinementAgent,
  runMarketResearchAgent,
  runFinanceAgent,
  runBrandAgent,
  runWebsiteAgent,
  runMarketingAgent,
  runBusinessAgent,
} from '@/agents/orchestrator';

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id || 'anonymous';

    const apiKey = process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GOOGLE_API_KEY is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      ideaId,
      rawIdea,
      businessInfo = {},
      verifiedPayload = null,
      language = 'en',
    } = body;

    const effectiveIdeaId = ideaId || crypto.randomUUID();
    const activeIdeaText =
      rawIdea ||
      verifiedPayload?.consensus_strategic_narrative?.improved_summary ||
      'Startup concept';

    const activeInfo = {
      ...businessInfo,
      company_name: verifiedPayload?.company_name || businessInfo?.company_name || businessInfo?.title,
    };

    // 1. Refinement Agent
    const refinedConcept = await runRefinementAgent(activeIdeaText, activeInfo, apiKey, language);

    // 2. Market Research Agent
    const marketResearch = await runMarketResearchAgent(refinedConcept, activeInfo, apiKey, language);

    // 3. Finance, Brand, Website, Marketing Agents in parallel
    const [financeModel, brandPackage, digitalPresence, growthPlan] = await Promise.all([
      runFinanceAgent(refinedConcept, activeInfo, marketResearch, apiKey, language),
      runBrandAgent(refinedConcept, activeInfo, apiKey, language),
      runWebsiteAgent(
        refinedConcept,
        activeInfo,
        { palette: { primary: '#1e1b4b', secondary: '#38bdf8' }, names: [activeInfo.company_name || 'Brand'] },
        apiKey,
        language
      ),
      runMarketingAgent(refinedConcept, activeInfo, marketResearch, apiKey, language),
    ]);

    // 4. Business Plan Integrator
    const businessPlan = await runBusinessAgent(
      refinedConcept,
      marketResearch,
      financeModel,
      brandPackage,
      digitalPresence,
      growthPlan,
      apiKey,
      language
    );

    // 5. Persist all 7 agent outputs to Neon Postgres
    await Promise.all([
      db.insert(agentRefinements).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: refinedConcept.thinking || '',
        concept: refinedConcept.concept || activeIdeaText,
        improved_summary: refinedConcept.improved_summary || activeInfo.company_name || activeIdeaText,
        raw_output: refinedConcept,
      }),
      db.insert(agentMarketResearch).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: marketResearch.thinking || '',
        tam: marketResearch.tam || '',
        competitors: marketResearch.competitors || [],
        opportunities: marketResearch.opportunities || [],
        raw_output: marketResearch,
      }),
      db.insert(agentFinanceModels).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: financeModel.thinking || '',
        breakeven_month: String(financeModel.breakevenMonth ?? ''),
        revenue_streams: financeModel.costBreakdown || [],
        raw_output: financeModel,
      }),
      db.insert(agentBrandPackages).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: brandPackage.thinking || '',
        brand_name: brandPackage.names?.[0] || activeInfo.company_name || '',
        tagline: brandPackage.tagline || '',
        color_palette: brandPackage.palette || {},
        raw_output: brandPackage,
      }),
      db.insert(agentDigitalPresence).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: digitalPresence.thinking || '',
        channels: digitalPresence.features || [],
        stack: digitalPresence.stack || [],
        markdown_deliverable: digitalPresence.markdown_deliverable || '',
        raw_output: digitalPresence,
      }),
      db.insert(agentGrowthPlans).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: growthPlan.thinking || '',
        channels: growthPlan.channels || [],
        acquisition_strategy: growthPlan.acquisitionPlan || '',
        kpis: growthPlan.roadmap90Day || [],
        raw_output: growthPlan,
      }),
      db.insert(agentBusinessPlans).values({
        idea_id: effectiveIdeaId,
        user_id: userId,
        thinking: businessPlan.thinking || '',
        executive_summary: businessPlan.lean_canvas_markdown || '',
        raw_output: businessPlan,
      }),
    ]);

    return NextResponse.json({
      success: true,
      ideaId: effectiveIdeaId,
      refinedConcept,
      marketResearch,
      financeModel,
      brandPackage,
      digitalPresence,
      growthPlan,
      businessPlan,
    });
  } catch (error: any) {
    console.error('Server blueprint generation failed:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to generate blueprint on server.' },
      { status: 500 }
    );
  }
}
