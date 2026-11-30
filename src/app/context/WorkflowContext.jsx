'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import {
  evaluateIdeaAsync,
  runRefinementAgent,
  runMarketResearchAgent,
  runFinanceAgent,
  runBrandAgent,
  runWebsiteAgent,
  runMarketingAgent,
  runBusinessAgent,
  runRefinementChatAgent,
  runOnboardingAgent,
  runAgenticUpdateAgent
} from '../../agents/orchestrator';
import { runCalendarUpdateAgent } from '../../agents/calendarUpdateAgent';

const WorkflowContext = createContext();

const STARTUP_IDEA_KEY = 'agentic:startupIdea';
const BUSINESS_INFO_KEY = 'agentic:businessInfo';
const AUTH_KEY = 'agentic:isAuthenticated';
const CURRENT_IDEA_ID_KEY = 'agentic:currentIdeaId';

const EMPTY_BUSINESS_INFO = {};

export function WorkflowProvider({ children }) {
  const { language } = useLanguage();
  const [rawUserIdea, setRawUserIdea] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [businessInfo, setBusinessInfo] = useState(EMPTY_BUSINESS_INFO);
  const [currentIdeaId, setCurrentIdeaId] = useState(null);
  const [onboardingChatHistory, setOnboardingChatHistory] = useState([]);
  const [onboardingProgress, setOnboardingProgress] = useState(0);
  
  // Agent outputs
  const [refinedConcept, setRefinedConcept] = useState(null);
  const [marketResearch, setMarketResearch] = useState(null);
  const [financeModel, setFinanceModel] = useState(null);
  const [brandPackage, setBrandPackage] = useState(null);
  const [digitalPresence, setDigitalPresence] = useState(null);
  const [growthPlan, setGrowthPlan] = useState(null);
  const [businessPlan, setBusinessPlan] = useState(null);
  const [verifiedBlueprint, setVerifiedBlueprint] = useState(null);

  // Flow statuses
  const [agentProgress, setAgentProgress] = useState({
    refinement: 'idle',
    market: 'idle',
    finance: 'idle',
    brand: 'idle',
    website: 'idle',
    marketing: 'idle',
    business: 'idle'
  });

  const [agentThinking, setAgentThinking] = useState({
    refinement: [],
    market: [],
    finance: [],
    brand: [],
    website: [],
    marketing: [],
    business: []
  });

  const [activeStep, setActiveStep] = useState('idea');

  // Hydrate states from localStorage on mount
  useEffect(() => {
    // Idea concept
    const savedIdea = localStorage.getItem(STARTUP_IDEA_KEY);
    if (savedIdea) {
      setRawUserIdea(savedIdea);
    }

    // Business questionnaire info
    const savedInfo = localStorage.getItem(BUSINESS_INFO_KEY);
    if (savedInfo) {
      try {
        setBusinessInfo(JSON.parse(savedInfo));
      } catch (e) {
        console.error("Error parsing stored businessInfo:", e);
      }
    }

    // Verified Blueprint
    const savedBlueprint = localStorage.getItem('agentic:verifiedBlueprint');
    if (savedBlueprint) {
      try {
        setVerifiedBlueprint(JSON.parse(savedBlueprint));
      } catch (e) {
        console.error("Error parsing stored verifiedBlueprint:", e);
      }
    }

    // Force auth active for this agentic workflow
    localStorage.setItem(AUTH_KEY, 'true');

    // Hydrate states from localStorage on mount
    const savedRefined = localStorage.getItem('agentic:refinedConcept');
    if (savedRefined) {
      try { setRefinedConcept(JSON.parse(savedRefined)); } catch (e) { console.error("Error parsing stored refinedConcept:", e); }
    }
    const savedMarket = localStorage.getItem('agentic:marketResearch');
    if (savedMarket) {
      try { setMarketResearch(JSON.parse(savedMarket)); } catch (e) { console.error("Error parsing stored marketResearch:", e); }
    }
    const savedFinance = localStorage.getItem('agentic:financeModel');
    if (savedFinance) {
      try { setFinanceModel(JSON.parse(savedFinance)); } catch (e) { console.error("Error parsing stored financeModel:", e); }
    }
    const savedBrand = localStorage.getItem('agentic:brandPackage');
    if (savedBrand) {
      try { setBrandPackage(JSON.parse(savedBrand)); } catch (e) { console.error("Error parsing stored brandPackage:", e); }
    }
    const savedDigital = localStorage.getItem('agentic:digitalPresence');
    if (savedDigital) {
      try { setDigitalPresence(JSON.parse(savedDigital)); } catch (e) { console.error("Error parsing stored digitalPresence:", e); }
    }
    const savedGrowth = localStorage.getItem('agentic:growthPlan');
    if (savedGrowth) {
      try { setGrowthPlan(JSON.parse(savedGrowth)); } catch (e) { console.error("Error parsing stored growthPlan:", e); }
    }
    const savedBusiness = localStorage.getItem('agentic:businessPlan');
    if (savedBusiness) {
      try { setBusinessPlan(JSON.parse(savedBusiness)); } catch (e) { console.error("Error parsing stored businessPlan:", e); }
    }

    const savedIdeaId = localStorage.getItem(CURRENT_IDEA_ID_KEY);
    if (savedIdeaId) {
      setCurrentIdeaId(savedIdeaId);
    }
  }, []);

  useEffect(() => {
    if (refinedConcept) {
      localStorage.setItem('agentic:refinedConcept', JSON.stringify(refinedConcept));
    } else {
      localStorage.removeItem('agentic:refinedConcept');
    }
  }, [refinedConcept]);

  useEffect(() => {
    if (marketResearch) {
      localStorage.setItem('agentic:marketResearch', JSON.stringify(marketResearch));
    } else {
      localStorage.removeItem('agentic:marketResearch');
    }
  }, [marketResearch]);

  useEffect(() => {
    if (financeModel) {
      localStorage.setItem('agentic:financeModel', JSON.stringify(financeModel));
    } else {
      localStorage.removeItem('agentic:financeModel');
    }
  }, [financeModel]);

  useEffect(() => {
    if (brandPackage) {
      localStorage.setItem('agentic:brandPackage', JSON.stringify(brandPackage));
    } else {
      localStorage.removeItem('agentic:brandPackage');
    }
  }, [brandPackage]);

  useEffect(() => {
    if (digitalPresence) {
      localStorage.setItem('agentic:digitalPresence', JSON.stringify(digitalPresence));
    } else {
      localStorage.removeItem('agentic:digitalPresence');
    }
  }, [digitalPresence]);

  useEffect(() => {
    if (growthPlan) {
      localStorage.setItem('agentic:growthPlan', JSON.stringify(growthPlan));
    } else {
      localStorage.removeItem('agentic:growthPlan');
    }
  }, [growthPlan]);

  useEffect(() => {
    if (businessPlan) {
      localStorage.setItem('agentic:businessPlan', JSON.stringify(businessPlan));
    } else {
      localStorage.removeItem('agentic:businessPlan');
    }
  }, [businessPlan]);

  const updateVerifiedBlueprint = (data) => {
    if (data) {
      localStorage.setItem('agentic:verifiedBlueprint', JSON.stringify(data));
    } else {
      localStorage.removeItem('agentic:verifiedBlueprint');
    }
    setVerifiedBlueprint(data);
  };

  const updateCurrentIdeaId = (ideaId) => {
    if (ideaId) {
      localStorage.setItem(CURRENT_IDEA_ID_KEY, ideaId);
    } else {
      localStorage.removeItem(CURRENT_IDEA_ID_KEY);
    }

    setCurrentIdeaId(ideaId);
  };

  const persistAgentOutput = async (table, output, mapOutput, overrideIdeaId = null) => {
    const ideaId = overrideIdeaId || currentIdeaId || localStorage.getItem(CURRENT_IDEA_ID_KEY);

    if (!ideaId) {
      console.warn(`Skipping ${table} save because no current idea id is set.`);
      return;
    }

    try {
      const payload = {
        idea_id: ideaId,
        ...mapOutput(output),
        raw_output: output
      };

      const res = await fetch('/api/agent-output', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table, payload }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        console.error(`Failed to save ${table}:`, errJson.error || res.statusText);
      }
    } catch (err) {
      console.error(`Failed to persist agent output for ${table}:`, err);
    }
  };

  const addThinkingLog = (agentKey, message) => {
    setAgentThinking(prev => ({
      ...prev,
      [agentKey]: [...prev[agentKey], `[${new Date().toLocaleTimeString()}] ${message}`]
    }));
  };

  const getApiKey = () => {
    return process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_API_KEY || process.env.VITE_GOOGLE_API_KEY;
  };

  const runSequentialPlanning = async () => {
    const key = getApiKey();
    setAgentProgress(prev => ({ ...prev, refinement: 'running', market: 'pending' }));
    setAgentThinking(prev => ({ ...prev, refinement: [], market: [] }));

    // --- 1. REFINEMENT AGENT ---
    addThinkingLog('refinement', 'Starting concept synthesis analysis...');
    await new Promise(r => setTimeout(r, 600));
    addThinkingLog('refinement', 'Synthesizing raw pitch with questionnaire data...');
    await new Promise(r => setTimeout(r, 800));
    addThinkingLog('refinement', 'Formulating core customer segment value proposition...');

    let refinedResult;
    try {
      refinedResult = await runRefinementAgent(rawUserIdea, businessInfo, key, language);
      setRefinedConcept(refinedResult);
      await persistAgentOutput('agent_refinements', refinedResult, (output) => ({
        thinking: output.thinking,
        concept: output.concept,
        improved_summary: output.improved_summary,
        key_differentiators: output.key_differentiators,
        target_audience_refined: output.target_audience_refined
      }));
      addThinkingLog('refinement', `Thinking Process: ${refinedResult.thinking}`);
      addThinkingLog('refinement', 'Concept successfully refined. Improved Summary generated.');
      setAgentProgress(prev => ({ ...prev, refinement: 'completed', market: 'running' }));
    } catch (err) {
      console.error(err);
      addThinkingLog('refinement', `Error during refinement: ${err.message}`);
      setAgentProgress(prev => ({ ...prev, refinement: 'failed' }));
      return false;
    }

    // --- 2. MARKET RESEARCH AGENT ---
    addThinkingLog('market', 'Initializing competitor mapping algorithms...');
    await new Promise(r => setTimeout(r, 800));
    addThinkingLog('market', 'Searching for active players in the sector...');
    await new Promise(r => setTimeout(r, 1000));
    addThinkingLog('market', 'Analyzing saturation index & target segment demographics...');

    try {
      const researchResult = await runMarketResearchAgent(refinedResult, businessInfo, key, language);
      setMarketResearch(researchResult);
      await persistAgentOutput('agent_market_research', researchResult, (output) => ({
        thinking: output.thinking,
        markdown_deliverable: output.markdown_deliverable,
        tam: output.tam,
        competitors: output.competitors,
        opportunities: output.opportunities,
        saturation_level: output.saturation_level,
        target_personas: output.target_personas
      }));
      addThinkingLog('market', `Thinking Process: ${researchResult.thinking}`);
      addThinkingLog('market', `TAM calculated: ${researchResult.tam}. Saturation index set.`);
      setAgentProgress(prev => ({ ...prev, market: 'completed' }));
      return true;
    } catch (err) {
      console.error(err);
      addThinkingLog('market', `Error during market research: ${err.message}`);
      setAgentProgress(prev => ({ ...prev, market: 'failed' }));
      return false;
    }
  };

  const runParallelSpecializedPlanning = async () => {
    const key = getApiKey();
    setAgentProgress(prev => ({
      ...prev,
      finance: 'running',
      brand: 'running',
      website: 'running',
      marketing: 'running',
      business: 'pending'
    }));

    setAgentThinking(prev => ({
      ...prev,
      finance: [],
      brand: [],
      website: [],
      marketing: [],
      business: []
    }));

    // Local timing log simulations for each agent running in parallel
    const runFinanceSim = async () => {
      addThinkingLog('finance', 'Analyzing initial capital setup cost list...');
      await new Promise(r => setTimeout(r, 800));
      addThinkingLog('finance', 'Verifying expense allocations conform to user budget...');
      await new Promise(r => setTimeout(r, 1200));
      addThinkingLog('finance', 'Determining proposed customer pricing tiers...');
      await new Promise(r => setTimeout(r, 1000));
      addThinkingLog('finance', 'Simulating monthly breakeven timeline metrics...');
      
      try {
        const activeConcept = refinedConcept || { concept: rawUserIdea, improved_summary: rawUserIdea };
        const result = await runFinanceAgent(activeConcept, businessInfo, marketResearch || {}, key, language);
        setFinanceModel(result);
        await persistAgentOutput('agent_finance_models', result, (output) => ({
          thinking: output.thinking,
          markdown_deliverable: output.markdown_deliverable,
          cost_breakdown: output.costBreakdown,
          revenue_forecast: output.revenueForecast,
          pricing_strategy: output.pricingStrategy,
          breakeven_month: output.breakevenMonth
        }));
        addThinkingLog('finance', `Thinking Process: ${result.thinking}`);
        addThinkingLog('finance', 'Financial model synthesized successfully.');
        setAgentProgress(prev => ({ ...prev, finance: 'completed' }));
        return result;
      } catch (err) {
        console.error(err);
        addThinkingLog('finance', `Error during financial planning: ${err.message}`);
        setAgentProgress(prev => ({ ...prev, finance: 'failed' }));
        throw err;
      }
    };

    const runBrandSim = async () => {
      addThinkingLog('brand', 'Brainstorming unique short-form names...');
      await new Promise(r => setTimeout(r, 600));
      addThinkingLog('brand', 'Checking candidate names against tone of voice rules...');
      await new Promise(r => setTimeout(r, 1400));
      addThinkingLog('brand', 'Generating color palettes matching minimalist dark styles...');
      await new Promise(r => setTimeout(r, 900));
      addThinkingLog('brand', 'Formulating visual branding tagline options...');
      
      try {
        const activeConcept = refinedConcept || { concept: rawUserIdea, improved_summary: rawUserIdea };
        const result = await runBrandAgent(activeConcept, businessInfo, key, language);
        setBrandPackage(result);
        await persistAgentOutput('agent_brand_packages', result, (output) => ({
          thinking: output.thinking,
          markdown_deliverable: output.markdown_deliverable,
          names: output.names,
          tagline: output.tagline,
          voice: output.voice,
          palette: output.palette,
          logo_concept: output.logoConcept
        }));
        addThinkingLog('brand', `Thinking Process: ${result.thinking}`);
        addThinkingLog('brand', 'Brand guidelines and assets successfully resolved.');
        setAgentProgress(prev => ({ ...prev, brand: 'completed' }));
        return result;
      } catch (err) {
        console.error(err);
        addThinkingLog('brand', `Error during brand planning: ${err.message}`);
        setAgentProgress(prev => ({ ...prev, brand: 'failed' }));
        throw err;
      }
    };

    const runWebsiteSim = async () => {
      addThinkingLog('website', 'Creating wireframe elements for landing page sections...');
      await new Promise(r => setTimeout(r, 1100));
      addThinkingLog('website', 'Drafting copywriting tailored to the brand tone...');
      await new Promise(r => setTimeout(r, 1000));
      addThinkingLog('website', 'Detailing key application feature scopes...');
      await new Promise(r => setTimeout(r, 800));
      addThinkingLog('website', 'Selecting recommended technical stack components...');
      
      try {
        const activeConcept = refinedConcept || { concept: rawUserIdea, improved_summary: rawUserIdea };
        const result = await runWebsiteAgent(activeConcept, businessInfo, brandPackage || { palette: { primary: '#1b0624', secondary: '#aeec1d' }, names: ['Brand'] }, key, language);
        setDigitalPresence(result);
        await persistAgentOutput('agent_digital_presence', result, (output) => ({
          thinking: output.thinking,
          markdown_deliverable: output.markdown_deliverable,
          landing_page_outline: output.landingPageOutline,
          features: output.features,
          stack: output.stack
        }));
        addThinkingLog('website', `Thinking Process: ${result.thinking}`);
        addThinkingLog('website', 'Website structure and design specifications compiled.');
        setAgentProgress(prev => ({ ...prev, website: 'completed' }));
        return result;
      } catch (err) {
        console.error(err);
        addThinkingLog('website', `Error during website planning: ${err.message}`);
        setAgentProgress(prev => ({ ...prev, website: 'failed' }));
        throw err;
      }
    };

    const runMarketingSim = async () => {
      addThinkingLog('marketing', 'Formulating core customer acquisition strategy...');
      await new Promise(r => setTimeout(r, 900));
      addThinkingLog('marketing', 'Prioritizing organic content and growth hack channels...');
      await new Promise(r => setTimeout(r, 1300));
      addThinkingLog('marketing', 'Mapping launch milestones for marketing pipeline...');
      await new Promise(r => setTimeout(r, 700));
      addThinkingLog('marketing', 'Structuring first 90-day roadmap phases...');
      
      try {
        const activeConcept = refinedConcept || { concept: rawUserIdea, improved_summary: rawUserIdea };
        const result = await runMarketingAgent(activeConcept, businessInfo, marketResearch || {}, key, language);
        setGrowthPlan(result);
        await persistAgentOutput('agent_growth_plans', result, (output) => ({
          thinking: output.thinking,
          markdown_deliverable: output.markdown_deliverable,
          channels: output.channels,
          acquisition_plan: output.acquisitionPlan,
          roadmap_90_day: output.roadmap90Day
        }));
        addThinkingLog('marketing', `Thinking Process: ${result.thinking}`);
        addThinkingLog('marketing', 'Launch growth plan successfully structured.');
        setAgentProgress(prev => ({ ...prev, marketing: 'completed' }));
        return result;
      } catch (err) {
        console.error(err);
        addThinkingLog('marketing', `Error during marketing planning: ${err.message}`);
        setAgentProgress(prev => ({ ...prev, marketing: 'failed' }));
        throw err;
      }
    };

    try {
      // Execute the 4 specialized agents in parallel
      const [financeRes, brandRes, websiteRes, marketingRes] = await Promise.all([
        runFinanceSim(),
        runBrandSim(),
        runWebsiteSim(),
        runMarketingSim()
      ]);

      // --- 5. BUSINESS PLAN AGENT (INTEGRATOR) ---
      setAgentProgress(prev => ({ ...prev, business: 'running' }));
      addThinkingLog('business', 'Initiating blueprint details integration...');
      await new Promise(r => setTimeout(r, 800));
      addThinkingLog('business', 'Consolidating finance, marketing, and web layout data...');
      await new Promise(r => setTimeout(r, 1200));
      addThinkingLog('business', 'Assembling standard 9-box Lean Canvas layout...');

      const bizPlanResult = await runBusinessAgent(
        refinedConcept,
        marketResearch,
        financeRes,
        brandRes,
        websiteRes,
        marketingRes,
        key,
        language
      );

      setBusinessPlan(bizPlanResult);
      await persistAgentOutput('agent_business_plans', bizPlanResult, (output) => ({
        thinking: output.thinking,
        lean_canvas_markdown: output.lean_canvas_markdown
      }));
      addThinkingLog('business', `Thinking Process: ${bizPlanResult.thinking}`);
      addThinkingLog('business', 'Lean Canvas compilation completed.');
      setAgentProgress(prev => ({ ...prev, business: 'completed' }));
      return true;
    } catch (err) {
      console.error("Parallel execution or integration failed:", err);
      setAgentProgress(prev => ({ ...prev, business: 'failed' }));
      return false;
    }
  };

  /**
   * Generates all 7 AI agent deliverables from the user's real idea + WarRoom consensus,
   * saves them to Neon Postgres under a persistent idea_id, and returns the ideaId.
   */
  const generateAndSaveFullBlueprint = async (verifiedPayload = null) => {
    const key = getApiKey();
    let ideaId = currentIdeaId || localStorage.getItem(CURRENT_IDEA_ID_KEY);
    if (!ideaId) {
      ideaId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `idea_${Date.now()}`;
    }
    updateCurrentIdeaId(ideaId);

    const activeIdeaText =
      rawUserIdea ||
      localStorage.getItem(STARTUP_IDEA_KEY) ||
      verifiedPayload?.consensus_strategic_narrative?.improved_summary ||
      'Startup concept';

    const activeInfo = {
      ...(businessInfo || {}),
      company_name: verifiedPayload?.company_name || businessInfo?.company_name || businessInfo?.title,
    };

    try {
      // 1. Refinement Agent
      const refinedResult = await runRefinementAgent(activeIdeaText, activeInfo, key, language);
      setRefinedConcept(refinedResult);
      await persistAgentOutput(
        'agent_refinements',
        refinedResult,
        (output) => ({
          thinking: output.thinking || '',
          concept: output.concept || activeIdeaText,
          improved_summary: output.improved_summary || verifiedPayload?.company_name || activeIdeaText,
          key_differentiators: output.key_differentiators || [],
          target_audience_refined: output.target_audience_refined || '',
        }),
        ideaId
      );

      // 2. Market Research Agent
      const researchResult = await runMarketResearchAgent(refinedResult, activeInfo, key, language);
      setMarketResearch(researchResult);
      await persistAgentOutput(
        'agent_market_research',
        researchResult,
        (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          tam: output.tam || '',
          competitors: output.competitors || [],
          opportunities: output.opportunities || [],
          saturation_level: output.saturation_level ?? 0,
          target_personas: output.target_personas || [],
        }),
        ideaId
      );

      // 3. Finance, Brand, Website, Marketing in parallel
      const [financeRes, brandRes, websiteRes, marketingRes] = await Promise.all([
        runFinanceAgent(refinedResult, activeInfo, researchResult, key, language),
        runBrandAgent(refinedResult, activeInfo, key, language),
        runWebsiteAgent(refinedResult, activeInfo, { palette: { primary: '#1e1b4b', secondary: '#38bdf8' }, names: [activeInfo.company_name || 'Brand'] }, key, language),
        runMarketingAgent(refinedResult, activeInfo, researchResult, key, language),
      ]);

      setFinanceModel(financeRes);
      setBrandPackage(brandRes);
      setDigitalPresence(websiteRes);
      setGrowthPlan(marketingRes);

      await Promise.all([
        persistAgentOutput(
          'agent_finance_models',
          financeRes,
          (output) => ({
            thinking: output.thinking || '',
            markdown_deliverable: output.markdown_deliverable || '',
            cost_breakdown: output.costBreakdown || [],
            revenue_forecast: output.revenueForecast || '',
            pricing_strategy: output.pricingStrategy || '',
            breakeven_month: output.breakevenMonth || 0,
          }),
          ideaId
        ),
        persistAgentOutput(
          'agent_brand_packages',
          brandRes,
          (output) => ({
            thinking: output.thinking || '',
            markdown_deliverable: output.markdown_deliverable || '',
            names: output.names || [],
            tagline: output.tagline || '',
            voice: output.voice || '',
            palette: output.palette || {},
            logo_concept: output.logoConcept || '',
          }),
          ideaId
        ),
        persistAgentOutput(
          'agent_digital_presence',
          websiteRes,
          (output) => ({
            thinking: output.thinking || '',
            markdown_deliverable: output.markdown_deliverable || '',
            landing_page_outline: output.landingPageOutline || [],
            features: output.features || [],
            stack: output.stack || [],
          }),
          ideaId
        ),
        persistAgentOutput(
          'agent_growth_plans',
          marketingRes,
          (output) => ({
            thinking: output.thinking || '',
            markdown_deliverable: output.markdown_deliverable || '',
            channels: output.channels || [],
            acquisition_plan: output.acquisitionPlan || '',
            roadmap_90_day: output.roadmap90Day || [],
          }),
          ideaId
        ),
      ]);

      // 4. Business Plan Integrator
      const bizPlanResult = await runBusinessAgent(
        refinedResult,
        researchResult,
        financeRes,
        brandRes,
        websiteRes,
        marketingRes,
        key,
        language
      );
      setBusinessPlan(bizPlanResult);
      await persistAgentOutput(
        'agent_business_plans',
        bizPlanResult,
        (output) => ({
          thinking: output.thinking || '',
          lean_canvas_markdown: output.lean_canvas_markdown || '',
        }),
        ideaId
      );

      return ideaId;
    } catch (err) {
      console.error('generateAndSaveFullBlueprint failed:', err);
      return ideaId;
    }
  };

  const updateStartupIdea = (idea) => {
    localStorage.setItem(STARTUP_IDEA_KEY, idea);
    setRawUserIdea(idea);
  };

  const updateBusinessInfo = (info) => {
    localStorage.setItem(BUSINESS_INFO_KEY, JSON.stringify(info));
    setBusinessInfo(info);
  };

  const updateRefinedConceptDirect = async (updatedConcept) => {
    setRefinedConcept(updatedConcept);
    await persistAgentOutput('agent_refinements', updatedConcept, (output) => ({
      thinking: output.thinking || '',
      concept: output.concept || '',
      improved_summary: output.improved_summary || '',
      key_differentiators: output.key_differentiators || [],
      target_audience_refined: output.target_audience_refined || ''
    }));
  };

  const updateFinanceModelDirect = async (updatedFinance) => {
    setFinanceModel(updatedFinance);
    await persistAgentOutput('agent_finance_models', updatedFinance, (output) => ({
      thinking: output.thinking || '',
      markdown_deliverable: output.markdown_deliverable || '',
      cost_breakdown: output.costBreakdown || [],
      revenue_forecast: output.revenueForecast || '',
      pricing_strategy: output.pricingStrategy || '',
      breakeven_month: output.breakevenMonth || 0
    }));
  };

  const updateMarketResearchDirect = async (updatedMarket) => {
    setMarketResearch(updatedMarket);
    await persistAgentOutput('agent_market_research', updatedMarket, (output) => ({
      thinking: output.thinking || '',
      markdown_deliverable: output.markdown_deliverable || '',
      tam: output.tam || '',
      competitors: output.competitors || [],
      opportunities: output.opportunities || [],
      saturation_level: output.saturation_level || 0,
      target_personas: output.target_personas || []
    }));
  };

  const updateBrandPackageDirect = async (updatedBrand) => {
    setBrandPackage(updatedBrand);
    await persistAgentOutput('agent_brand_packages', updatedBrand, (output) => ({
      thinking: output.thinking || '',
      markdown_deliverable: output.markdown_deliverable || '',
      names: output.names || [],
      tagline: output.tagline || '',
      voice: output.voice || '',
      palette: output.palette || {},
      logo_concept: output.logoConcept || ''
    }));
  };

  const updateDigitalPresenceDirect = async (updatedDigital) => {
    setDigitalPresence(updatedDigital);
    await persistAgentOutput('agent_digital_presence', updatedDigital, (output) => ({
      thinking: output.thinking || '',
      markdown_deliverable: output.markdown_deliverable || '',
      landing_page_outline: output.landingPageOutline || [],
      features: output.features || [],
      stack: output.stack || []
    }));
  };

  const updateGrowthPlanDirect = async (updatedGrowth) => {
    setGrowthPlan(updatedGrowth);
    await persistAgentOutput('agent_growth_plans', updatedGrowth, (output) => ({
      thinking: output.thinking || '',
      markdown_deliverable: output.markdown_deliverable || '',
      channels: output.channels || [],
      acquisition_plan: output.acquisitionPlan || '',
      roadmap_90_day: output.roadmap90Day || []
    }));
  };

  const updateRoadmapMilestonesDirect = async (newMilestones) => {
    if (verifiedBlueprint) {
      const updatedBlueprint = {
        ...verifiedBlueprint,
        actionable_roadmap_milestones: newMilestones
      };
      updateVerifiedBlueprint(updatedBlueprint);
    }
    const currentGrowthPlan = growthPlan || {};
    const updatedGrowth = {
      ...currentGrowthPlan,
      roadmap90Day: newMilestones.map(m => `${m.phase || ''} (${m.date || ''}): ${m.title || ''} - ${m.desc || ''}`)
    };
    await updateGrowthPlanDirect(updatedGrowth);
  };

  const executeCalendarUpdate = async (prompt, currentMilestones) => {
    const key = getApiKey();
    return await runCalendarUpdateAgent(prompt, currentMilestones, key, language);
  };

  const triggerRediscovery = async (changedModelName, updatedModelDirect = null) => {
    const key = getApiKey();
    
    let currentRefined = refinedConcept || {};
    let currentMarket = marketResearch || {};
    let currentFinance = financeModel || {};
    let currentBrand = brandPackage || {};
    let currentDigital = digitalPresence || {};
    let currentGrowth = growthPlan || {};

    if (updatedModelDirect) {
      if (changedModelName === 'overview') currentRefined = updatedModelDirect;
      if (changedModelName === 'market') currentMarket = updatedModelDirect;
      if (changedModelName === 'finance') currentFinance = updatedModelDirect;
      if (changedModelName === 'brand') currentBrand = updatedModelDirect;
      if (changedModelName === 'digital') currentDigital = updatedModelDirect;
      if (changedModelName === 'growth') currentGrowth = updatedModelDirect;
    }

    const currentBlueprint = {
      refinedConcept: currentRefined,
      marketResearch: currentMarket,
      financeModel: currentFinance,
      brandPackage: currentBrand,
      digitalPresence: currentDigital,
      growthPlan: currentGrowth
    };

    addThinkingLog('business', `Triggering agentic rediscovery cascade for updated ${changedModelName} model...`);

    try {
      const updateResponse = await runAgenticUpdateAgent(
        changedModelName,
        updatedModelDirect,
        currentBlueprint,
        businessInfo,
        key,
        language
      );

      addThinkingLog('business', `Agentic Analysis: ${updateResponse.thinking}`);
      
      const affectedSet = new Set(updateResponse.affected_tabs || []);
      if (changedModelName === 'overview') {
        ['market', 'finance', 'brand', 'digital', 'growth'].forEach(t => affectedSet.add(t));
      } else if (changedModelName === 'market') {
        ['finance', 'growth'].forEach(t => affectedSet.add(t));
      } else if (changedModelName === 'finance') {
        ['growth'].forEach(t => affectedSet.add(t));
      } else if (changedModelName === 'brand') {
        ['digital'].forEach(t => affectedSet.add(t));
      } else if (changedModelName === 'digital') {
        ['finance', 'growth'].forEach(t => affectedSet.add(t));
      } else if (changedModelName === 'growth') {
        ['finance'].forEach(t => affectedSet.add(t));
      }
      affectedSet.delete(changedModelName);
      const affected = Array.from(affectedSet);

      addThinkingLog('business', `Affected downstream modules identified (including strategist dependencies): ${affected.join(', ') || 'none'}`);

      if (changedModelName === 'overview' && updatedModelDirect) {
        addThinkingLog('business', 'Persisting updated Refined Concept...');
        await updateRefinedConceptDirect(updatedModelDirect);
        currentRefined = updatedModelDirect;
      }
      if (changedModelName === 'market' && updatedModelDirect) {
        addThinkingLog('market', 'Persisting updated Market Intelligence...');
        await updateMarketResearchDirect(updatedModelDirect);
        currentMarket = updatedModelDirect;
      }
      if (changedModelName === 'finance' && updatedModelDirect) {
        addThinkingLog('finance', 'Persisting updated Finance Model...');
        await updateFinanceModelDirect(updatedModelDirect);
        currentFinance = updatedModelDirect;
      }
      if (changedModelName === 'brand' && updatedModelDirect) {
        addThinkingLog('brand', 'Persisting updated Brand Package...');
        await updateBrandPackageDirect(updatedModelDirect);
        currentBrand = updatedModelDirect;
      }
      if (changedModelName === 'digital' && updatedModelDirect) {
        addThinkingLog('website', 'Persisting updated Digital Presence...');
        await updateDigitalPresenceDirect(updatedModelDirect);
        currentDigital = updatedModelDirect;
      }
      if (changedModelName === 'growth' && updatedModelDirect) {
        addThinkingLog('marketing', 'Persisting updated Growth Plan...');
        await updateGrowthPlanDirect(updatedModelDirect);
        currentGrowth = updatedModelDirect;
      }

      if (affected.includes('overview')) {
        addThinkingLog('refinement', 'Refined concept affected. Re-running Refinement Agent...');
        const newRefined = await runRefinementAgent(rawUserIdea, businessInfo, key, language);
        setRefinedConcept(newRefined);
        await persistAgentOutput('agent_refinements', newRefined, (output) => ({
          thinking: output.thinking || '',
          concept: output.concept || '',
          improved_summary: output.improved_summary || '',
          key_differentiators: output.key_differentiators || [],
          target_audience_refined: output.target_audience_refined || ''
        }));
        currentRefined = newRefined;
      }

      if (affected.includes('market')) {
        addThinkingLog('market', 'Market research affected. Re-running Market Research Agent...');
        const newMarket = await runMarketResearchAgent(currentRefined, businessInfo, key, language);
        setMarketResearch(newMarket);
        await persistAgentOutput('agent_market_research', newMarket, (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          tam: output.tam || '',
          competitors: output.competitors || [],
          opportunities: output.opportunities || [],
          saturation_level: output.saturation_level || 0,
          target_personas: output.target_personas || []
        }));
        currentMarket = newMarket;
      }

      if (affected.includes('finance')) {
        addThinkingLog('finance', 'Financial model affected. Re-running Finance Agent...');
        const newFinance = await runFinanceAgent(currentRefined, businessInfo, currentMarket, key, language);
        setFinanceModel(newFinance);
        await persistAgentOutput('agent_finance_models', newFinance, (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          cost_breakdown: output.costBreakdown || [],
          revenue_forecast: output.revenueForecast || '',
          pricing_strategy: output.pricingStrategy || '',
          breakeven_month: output.breakevenMonth || 0
        }));
        currentFinance = newFinance;
      }

      if (affected.includes('brand')) {
        addThinkingLog('brand', 'Brand identity affected. Re-running Brand Agent...');
        const newBrand = await runBrandAgent(currentRefined, businessInfo, key, language);
        setBrandPackage(newBrand);
        await persistAgentOutput('agent_brand_packages', newBrand, (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          names: output.names || [],
          tagline: output.tagline || '',
          voice: output.voice || '',
          palette: output.palette || {},
          logo_concept: output.logoConcept || ''
        }));
        currentBrand = newBrand;
      }

      if (affected.includes('digital')) {
        addThinkingLog('website', 'Digital presence affected. Re-running Website/Product Agent...');
        const newDigital = await runWebsiteAgent(currentRefined, businessInfo, currentBrand, key, language);
        setDigitalPresence(newDigital);
        await persistAgentOutput('agent_digital_presence', newDigital, (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          landing_page_outline: output.landingPageOutline || [],
          features: output.features || [],
          stack: output.stack || []
        }));
        currentDigital = newDigital;
      }

      if (affected.includes('growth')) {
        addThinkingLog('marketing', 'Growth roadmap affected. Re-running Marketing Agent...');
        const newGrowth = await runMarketingAgent(currentRefined, businessInfo, currentMarket, key, language);
        setGrowthPlan(newGrowth);
        await persistAgentOutput('agent_growth_plans', newGrowth, (output) => ({
          thinking: output.thinking || '',
          markdown_deliverable: output.markdown_deliverable || '',
          channels: output.channels || [],
          acquisition_plan: output.acquisitionPlan || '',
          roadmap_90_day: output.roadmap90Day || []
        }));
        currentGrowth = newGrowth;
      }

      addThinkingLog('business', 'Integrating all modified properties into updated Lean Canvas...');
      const bizPlanResult = await runBusinessAgent(
        currentRefined,
        currentMarket,
        currentFinance,
        currentBrand,
        currentDigital,
        currentGrowth,
        key,
        language
      );

      setBusinessPlan(bizPlanResult);
      await persistAgentOutput('agent_business_plans', bizPlanResult, (output) => ({
        thinking: output.thinking,
        lean_canvas_markdown: output.lean_canvas_markdown
      }));

      addThinkingLog('business', 'Rediscovery successfully synchronized and persisted.');
      return true;
    } catch (err) {
      console.error("Rediscovery failed:", err);
      addThinkingLog('business', `Rediscovery error: ${err.message}`);
      return false;
    }
  };


  const executeRefinementChat = async (userMessage) => {
    const key = getApiKey();
    const currentBlueprint = {
      financeModel: financeModel || DEFAULT_FINANCE_FALLBACK,
      marketResearch: marketResearch || DEFAULT_MARKET_FALLBACK,
      brandPackage: brandPackage || DEFAULT_BRAND_FALLBACK,
      digitalPresence: digitalPresence || DEFAULT_DIGITAL_FALLBACK,
      growthPlan: growthPlan || DEFAULT_MARKETING_FALLBACK
    };

    try {
      const response = await runRefinementChatAgent(userMessage, currentBlueprint, businessInfo, key, language);
      
      if (response.updated_financeModel) setFinanceModel(response.updated_financeModel);
      if (response.updated_marketResearch) setMarketResearch(response.updated_marketResearch);
      if (response.updated_brandPackage) setBrandPackage(response.updated_brandPackage);
      if (response.updated_digitalPresence) setDigitalPresence(response.updated_digitalPresence);
      if (response.updated_growthPlan) setGrowthPlan(response.updated_growthPlan);

      // Re-run business agent to update Lean Canvas
      const bizPlanResult = await runBusinessAgent(
        refinedConcept || DEFAULT_CONCEPT_FALLBACK,
        response.updated_marketResearch,
        response.updated_financeModel,
        response.updated_brandPackage,
        response.updated_digitalPresence,
        response.updated_growthPlan,
        key,
        language
      );
      setBusinessPlan(bizPlanResult);

      return response.reply_message;
    } catch (err) {
      console.error("Refinement Chat failed:", err);
      throw err;
    }
  };

  const executeOnboardingChat = async (userMessage, location, category) => {
    const key = getApiKey();
    try {
      const response = await runOnboardingAgent(userMessage, onboardingChatHistory, location, category, key, language);
      
      const newHistory = [
        ...onboardingChatHistory,
        { role: 'user', content: userMessage }
      ];
      if (response.reply_message) {
        newHistory.push({
          role: 'model',
          content: response.reply_message,
          options: response.options || [],
          current_step: response.current_step
        });
      }
      
      setOnboardingChatHistory(newHistory);

      // Advance progress: either from current_step - 1, or requirements_met_count
      const calculatedProgress = response.is_complete
        ? 6
        : (response.current_step ? Math.max(0, response.current_step - 1) : (response.requirements_met_count || 0));
      setOnboardingProgress(calculatedProgress);

      if (response.is_complete) {
        updateStartupIdea(response.startup_idea_summary);
        updateBusinessInfo(response.business_info_payload);
        const newIdeaId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `idea_${Date.now()}`;
        updateCurrentIdeaId(newIdeaId);
        await persistAgentOutput(
          'agent_refinements',
          {
            thinking: 'Captured from 6-step founder onboarding interview.',
            concept: response.startup_idea_summary,
            improved_summary: response.business_info_payload?.title || response.startup_idea_summary,
            key_differentiators: [],
            target_audience_refined: response.business_info_payload?.target_customers || '',
          },
          (output) => ({
            thinking: output.thinking,
            concept: output.concept,
            improved_summary: output.improved_summary,
          }),
          newIdeaId
        );
      }

      return response;
    } catch (err) {
      console.error("Onboarding Chat failed:", err);
      throw err;
    }
  };

  const resetWorkflow = () => {
    setValidationResult(null);
    setRefinedConcept(null);
    setMarketResearch(null);
    setFinanceModel(null);
    setBrandPackage(null);
    setDigitalPresence(null);
    setGrowthPlan(null);
    setBusinessPlan(null);
    setVerifiedBlueprint(null);
    updateCurrentIdeaId(null);
    
    // Clear onboarding state
    setOnboardingChatHistory([]);
    setOnboardingProgress(0);
    
    // Clear idea and business info state and storage
    setRawUserIdea('');
    setBusinessInfo(EMPTY_BUSINESS_INFO);
    localStorage.removeItem(STARTUP_IDEA_KEY);
    localStorage.removeItem(BUSINESS_INFO_KEY);
    localStorage.removeItem('agentic:verifiedBlueprint');
    localStorage.removeItem('agentic:refinedConcept');
    localStorage.removeItem('agentic:marketResearch');
    localStorage.removeItem('agentic:financeModel');
    localStorage.removeItem('agentic:brandPackage');
    localStorage.removeItem('agentic:digitalPresence');
    localStorage.removeItem('agentic:growthPlan');
    localStorage.removeItem('agentic:businessPlan');

    setAgentProgress({
      refinement: 'idle',
      market: 'idle',
      finance: 'idle',
      brand: 'idle',
      website: 'idle',
      marketing: 'idle',
      business: 'idle'
    });
    setAgentThinking({
      refinement: [],
      market: [],
      finance: [],
      brand: [],
      website: [],
      marketing: [],
      business: []
    });
    setActiveStep('idea');
  };

  return (
    <WorkflowContext.Provider value={{
      rawUserIdea,
      updateStartupIdea,
      validationResult,
      setValidationResult,
      businessInfo,
      updateBusinessInfo,
      currentIdeaId,
      updateCurrentIdeaId,
      refinedConcept,
      marketResearch,
      financeModel,
      brandPackage,
      digitalPresence,
      growthPlan,
      businessPlan,
      verifiedBlueprint,
      updateVerifiedBlueprint,
      setFinanceModel,
      setBrandPackage,
      setDigitalPresence,
      setGrowthPlan,
      setBusinessPlan,
      setRefinedConcept,
      setMarketResearch,
      agentProgress,
      agentThinking,
      activeStep,
      setActiveStep,
      runSequentialPlanning,
      runParallelSpecializedPlanning,
      generateAndSaveFullBlueprint,
      executeRefinementChat,
      executeOnboardingChat,
      onboardingChatHistory,
      setOnboardingChatHistory,
      onboardingProgress,
      setOnboardingProgress,
      resetWorkflow,
      updateFinanceModelDirect,
      updateMarketResearchDirect,
      updateBrandPackageDirect,
      updateDigitalPresenceDirect,
      updateGrowthPlanDirect,
      updateRefinedConceptDirect,
      updateRoadmapMilestonesDirect,
      executeCalendarUpdate,
      triggerRediscovery
    }}>
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflow must be used within a WorkflowProvider');
  }
  return context;
}
