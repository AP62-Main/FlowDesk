/**
 * aiService.js
 * OpenAI GPT-4o-mini powered AI features for FlowDesk.
 * Provides: email drafts, follow-up suggestions, contract generation, profit analysis.
 */

const OpenAI = require('openai');

let openaiClient;

const getClient = () => {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
};

/**
 * Core chat completion helper
 * @param {string} systemPrompt - System instruction
 * @param {string} userPrompt - User message
 * @param {number} maxTokens - Max response tokens
 * @returns {Promise<string>} AI-generated text
 */
const chat = async (systemPrompt, userPrompt, maxTokens = 1000) => {
  const client = getClient();
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.7,
  });
  return completion.choices[0]?.message?.content?.trim() || '';
};

/**
 * Draft a client email based on context
 * @param {object} context - { freelancerName, clientName, subject, context, tone }
 * @returns {Promise<string>} Email draft string
 */
const draftClientEmail = async (context) => {
  const systemPrompt = `You are a professional business communication assistant for FlowDesk, a freelancer CRM platform.
Draft clear, professional, and warm emails on behalf of freelancers to their clients.
Format: Return ONLY the email body (no subject line, no "Subject:" prefix). Start directly with the greeting.`;

  const userPrompt = `Draft an email with the following context:
- Freelancer: ${context.freelancerName || 'the freelancer'}
- Client: ${context.clientName || 'the client'}
- Subject/Purpose: ${context.subject || context.context || 'general communication'}
- Tone: ${context.tone || 'professional and friendly'}
${context.additionalContext ? `- Additional context: ${context.additionalContext}` : ''}

Keep it concise (under 150 words), professional, and action-oriented.`;

  return chat(systemPrompt, userPrompt, 400);
};

/**
 * Suggest a follow-up message for a lead
 * @param {object} leadData - { name, company, stage, lastContact, notes, source }
 * @returns {Promise<string>} Follow-up message suggestion
 */
const suggestFollowUp = async (leadData) => {
  const systemPrompt = `You are a sales communication expert for freelancers on FlowDesk CRM.
Suggest brief, personalized, non-pushy follow-up messages for leads at various pipeline stages.
Return ONLY the follow-up message text. Keep it under 100 words.`;

  const userPrompt = `Suggest a follow-up message for this lead:
- Name: ${leadData.name || 'the prospect'}
- Company: ${leadData.company || 'their company'}
- Pipeline Stage: ${leadData.stage || 'new'}
- Source: ${leadData.source || 'unknown'}
- Notes: ${leadData.notes || 'No specific notes'}
- Last Contact: ${leadData.lastContact ? new Date(leadData.lastContact).toLocaleDateString() : 'Not recorded'}

The message should be appropriate for the stage and encourage them to move forward.`;

  return chat(systemPrompt, userPrompt, 250);
};

/**
 * Generate a contract draft for a project
 * @param {object} projectData - { title, description, budget, currency, deadline, freelancerName, clientName, revisionLimit }
 * @returns {Promise<string>} Contract text
 */
const generateContractDraft = async (projectData) => {
  const systemPrompt = `You are a legal document assistant specialized in freelance contracts.
Generate a professional, plain-language freelance project contract.
Include: scope of work, payment terms, revision policy, deliverables, timeline, and ownership rights.
Format with clear numbered sections.`;

  const userPrompt = `Generate a freelance contract for this project:
- Project Title: ${projectData.title || 'Freelance Project'}
- Description: ${projectData.description || 'As discussed'}
- Budget: ${projectData.currency || 'USD'} ${projectData.budget || 'TBD'}
- Deadline: ${projectData.deadline ? new Date(projectData.deadline).toLocaleDateString() : 'To be agreed'}
- Freelancer: ${projectData.freelancerName || '[Freelancer Name]'}
- Client: ${projectData.clientName || '[Client Name]'}
- Revision Limit: ${projectData.revisionLimit || 3} revisions included

Make it professional, clear, and protective of both parties. Use plain English — avoid excessive legalese.`;

  return chat(systemPrompt, userPrompt, 1500);
};

/**
 * Analyze profit margin for a project
 * @param {object} projectData - { title, budget, totalTimeSpent, hourlyRate, expenses, currency }
 * @returns {Promise<string>} Analysis text with insights and recommendations
 */
const analyzeProfitMargin = async (projectData) => {
  const systemPrompt = `You are a business analytics assistant for freelancers on FlowDesk CRM.
Analyze project profitability and provide actionable insights.
Be specific, data-driven, and practical. Format with clear sections.`;

  const hoursSpent = (projectData.totalTimeSpent || 0) / 60;
  const effectiveRate = hoursSpent > 0
    ? ((projectData.budget || 0) / hoursSpent).toFixed(2)
    : 'N/A';

  const userPrompt = `Analyze the profitability of this project:
- Project: ${projectData.title || 'Untitled Project'}
- Budget: ${projectData.currency || 'USD'} ${projectData.budget || 0}
- Time Spent: ${hoursSpent.toFixed(1)} hours
- Effective Hourly Rate: ${projectData.currency || 'USD'} ${effectiveRate}/hr
- Target Hourly Rate: ${projectData.currency || 'USD'} ${projectData.hourlyRate || 0}/hr
- Additional Expenses: ${projectData.currency || 'USD'} ${projectData.expenses || 0}

Provide:
1. Profit margin assessment
2. Time efficiency analysis
3. 2-3 specific recommendations to improve profitability on future similar projects
Keep the analysis concise and actionable (under 300 words).`;

  return chat(systemPrompt, userPrompt, 600);
};

module.exports = {
  draftClientEmail,
  suggestFollowUp,
  generateContractDraft,
  analyzeProfitMargin,
};
