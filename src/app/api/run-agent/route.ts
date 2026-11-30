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
      stage,
      ideaId,
      rawIdea,
      businessInfo = {},
      refinedConcept,
      marketResearch,
      financeModel,
      brandPackage,
      digitalPresence,
      growthPlan,
      language = 'en',
    } = body;

    if (!ideaId) {
      return NextResponse.json({ error: 'ideaId is required.' }, { status: 400 });
    }

    if (stage === 'refinement') {
      const result = await runRefinementAgent(rawIdea, businessInfo, apiKey, language);
      await db.insert(agentRefinements).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        concept: result.concept || rawIdea,
        improved_summary: result.improved_summary || businessInfo?.company_name || rawIdea,
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'market') {
      const result = await runMarketResearchAgent(refinedConcept, businessInfo, apiKey, language);
      await db.insert(agentMarketResearch).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        tam: result.tam || '',
        competitors: result.competitors || [],
        opportunities: result.opportunities || [],
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'finance') {
      const result = await runFinanceAgent(refinedConcept, businessInfo, marketResearch, apiKey, language);
      await db.insert(agentFinanceModels).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        breakeven_month: String(result.breakevenMonth ?? ''),
        revenue_streams: result.costBreakdown || [],
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'brand') {
      const result = await runBrandAgent(refinedConcept, businessInfo, apiKey, language);
      await db.insert(agentBrandPackages).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        brand_name: result.names?.[0] || businessInfo?.company_name || '',
        tagline: result.tagline || '',
        color_palette: result.palette || {},
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'website') {
      const result = await runWebsiteAgent(
        refinedConcept,
        businessInfo,
        brandPackage || { palette: { primary: '#1e1b4b', secondary: '#38bdf8' }, names: [businessInfo?.company_name || 'Brand'] },
        apiKey,
        language
      );
      await db.insert(agentDigitalPresence).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        channels: result.features || [],
        stack: result.stack || [],
        markdown_deliverable: result.markdown_deliverable || '',
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'marketing') {
      const result = await runMarketingAgent(refinedConcept, businessInfo, marketResearch, apiKey, language);
      await db.insert(agentGrowthPlans).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        channels: result.channels || [],
        acquisition_strategy: result.acquisitionPlan || '',
        kpis: result.roadmap90Day || [],
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    if (stage === 'business') {
      const result = await runBusinessAgent(
        refinedConcept,
        marketResearch,
        financeModel,
        brandPackage,
        digitalPresence,
        growthPlan,
        apiKey,
        language
      );
      await db.insert(agentBusinessPlans).values({
        idea_id: ideaId,
        user_id: userId,
        thinking: result.thinking || '',
        executive_summary: result.lean_canvas_markdown || '',
        raw_output: result,
      });
      return NextResponse.json({ result });
    }

    return NextResponse.json({ error: `Unknown stage: ${stage}` }, { status: 400 });
  } catch (error: any) {
    console.error('Server /api/run-agent error:', error);
    return NextResponse.json(
      { error: error?.message || 'Agent stage execution failed.' },
      { status: 500 }
    );
  }
}
