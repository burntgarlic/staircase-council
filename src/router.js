import Anthropic from '@anthropic-ai/sdk';
import { MANAGER_SYSTEM_PROMPT, AGENT_ROUTING_PROMPT } from '../agents/manager.js';
import { AGENTS } from '../agents/specialists.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
const MAX_TOKENS = 2000;

let _client;

function getClient() {
  if (!_client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        'ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.'
      );
    }
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}

async function route(userMessage) {
  const client = getClient();
  const routingPrompt = AGENT_ROUTING_PROMPT(userMessage);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    system: 'You are a routing agent. Respond ONLY with valid JSON — no markdown, no explanation.',
    messages: [{ role: 'user', content: routingPrompt }],
  });

  const raw = response.content[0].text.trim();

  try {
    const cleaned = raw.replace(/```(?:json)?\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed = JSON.parse(cleaned);
    const keys = Array.isArray(parsed.agents) ? parsed.agents : [];
    const valid = keys.filter(k => AGENTS[k]);
    return valid.length > 0 ? valid : ['ORACLE'];
  } catch {
    return ['ORACLE'];
  }
}

async function callAgent(key, userMessage, history) {
  const agent = AGENTS[key];
  if (!agent) throw new Error(`Unknown agent key: ${key}`);

  const client = getClient();
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: agent.prompt,
    messages: [...history, { role: 'user', content: userMessage }],
  });

  return {
    key,
    name: agent.name,
    icon: agent.icon,
    text: response.content[0].text,
  };
}

async function synthesise(agentResponses, userMessage, history) {
  const client = getClient();

  const combined = agentResponses
    .map(r => `=== ${r.name} ===\n${r.text}`)
    .join('\n\n');

  const synthesisPrompt =
    `The user asked: "${userMessage}"\n\n` +
    `Council specialist responses:\n\n${combined}\n\n` +
    `Synthesise these into one unified, cohesive response.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: MANAGER_SYSTEM_PROMPT,
    messages: [...history, { role: 'user', content: synthesisPrompt }],
  });

  return response.content[0].text;
}

export async function processManagerMessage(userMessage, history) {
  const agentKeys = await route(userMessage);

  const responses = await Promise.all(
    agentKeys.map(key => callAgent(key, userMessage, history))
  );

  let finalText;
  let isSingleAgent = false;

  if (responses.length === 1) {
    finalText = responses[0].text;
    isSingleAgent = true;
  } else {
    finalText = await synthesise(responses, userMessage, history);
  }

  return {
    agentKeys,
    agentNames: agentKeys.map(k => AGENTS[k].name),
    responses,
    final: finalText,
    isSingleAgent,
  };
}

export async function processDirectMessage(key, userMessage, history) {
  const result = await callAgent(key, userMessage, history);
  return result.text;
}

export { AGENTS };
