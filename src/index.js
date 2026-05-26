#!/usr/bin/env node
import 'dotenv/config';
import readline from 'readline';
import pc from 'picocolors';
import { processManagerMessage, processDirectMessage, AGENTS } from './router.js';
import * as fmt from './formatter.js';

// slug → agent key  (e.g. 'propagandist' → 'PROPAGANDIST')
const slugToKey = {};
for (const key of Object.keys(AGENTS)) {
  slugToKey[key.toLowerCase()] = key;
}

// Per-session conversation histories
const histories = {
  manager: [],
  direct: Object.fromEntries(Object.keys(AGENTS).map(k => [k, []])),
};

// Current mode: 'manager' or a specialist key like 'PROPAGANDIST'
let mode = 'manager';

function getPromptText() {
  if (mode === 'manager') {
    return pc.bold(pc.yellow('Council')) + pc.dim(' › ') + ' ';
  }
  const agent = AGENTS[mode];
  return pc.bold(pc.yellow(agent.name)) + pc.dim(' › ') + ' ';
}

function currentHistory() {
  return mode === 'manager' ? histories.manager : histories.direct[mode];
}

async function handleInput(raw) {
  const input = raw.trim();
  if (!input) return;

  // ── Commands ──────────────────────────────────────────────────────────────

  if (input === '/exit' || input === '/quit') {
    console.log(pc.dim('\n  The Council is dismissed. Farewell.\n'));
    process.exit(0);
  }

  if (input === '/agents' || input === '/specialists' || input === '/help') {
    fmt.printAgentList(AGENTS);
    return;
  }

  if (input === '/clear') {
    if (mode === 'manager') {
      histories.manager.length = 0;
      fmt.printClear('Council');
    } else {
      histories.direct[mode].length = 0;
      fmt.printClear(AGENTS[mode].name);
    }
    return;
  }

  if (input === '/manager' || input === '/council') {
    if (mode !== 'manager') {
      mode = 'manager';
      fmt.printModeSwitch(null, null, true);
    }
    return;
  }

  if (input.startsWith('/')) {
    const slug = input.slice(1).toLowerCase();
    const key = slugToKey[slug];
    if (key) {
      mode = key;
      fmt.printModeSwitch(AGENTS[key].name, AGENTS[key].icon, false);
    } else {
      fmt.printError(`Unknown command: ${input} — type /agents to see available specialists.`);
    }
    return;
  }

  // ── Message processing ────────────────────────────────────────────────────

  const history = currentHistory();

  try {
    if (mode === 'manager') {
      const result = await processManagerMessage(input, history);

      fmt.printRouting(result.agentNames);

      if (result.isSingleAgent) {
        const agent = AGENTS[result.agentKeys[0]];
        fmt.printAgentHeader(result.responses[0].name, agent.icon);
        fmt.printResponse(result.final);
      } else {
        for (const r of result.responses) {
          fmt.printAgentHeader(r.name, AGENTS[r.key].icon);
          fmt.printResponse(r.text);
        }
        fmt.printDivider();
        fmt.printSynthesisHeader();
        fmt.printResponse(result.final);
      }

      histories.manager.push({ role: 'user', content: input });
      histories.manager.push({ role: 'assistant', content: result.final });

    } else {
      const text = await processDirectMessage(mode, input, history);
      const agent = AGENTS[mode];
      fmt.printAgentHeader(agent.name, agent.icon);
      fmt.printResponse(text);

      histories.direct[mode].push({ role: 'user', content: input });
      histories.direct[mode].push({ role: 'assistant', content: text });
    }
  } catch (err) {
    fmt.printError(err.message ?? String(err));
  }
}

async function main() {
  fmt.printBanner();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  process.on('SIGINT', () => {
    console.log(pc.dim('\n  The Council is dismissed. Farewell.\n'));
    process.exit(0);
  });

  rl.on('close', () => process.exit(0));

  const ask = () => {
    rl.question(getPromptText(), async answer => {
      await handleInput(answer);
      ask();
    });
  };

  ask();
}

main().catch(err => {
  console.error(pc.red('Fatal error:'), err.message);
  process.exit(1);
});
