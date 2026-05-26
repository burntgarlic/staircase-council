import pc from 'picocolors';

export function printBanner() {
  console.log('');
  console.log(pc.bold(pc.yellow('  ┌─────────────────────────────────────────────┐')));
  console.log(pc.bold(pc.yellow('  │          THE STAIRCASE COUNCIL              │')));
  console.log(pc.bold(pc.yellow('  │    Staircase Property Group · Auckland NZ   │')));
  console.log(pc.bold(pc.yellow('  └─────────────────────────────────────────────┘')));
  console.log('');
  console.log(pc.dim('  The Council is assembled. Type your request.'));
  console.log(pc.dim('  /agents  /clear  /exit  /<specialist>  /manager'));
  console.log('');
}

export function printRouting(agentNames) {
  const nameStr = agentNames.join(' + ');
  console.log('\n' + pc.dim('[Routing to: ') + pc.bold(pc.yellow(nameStr)) + pc.dim(']'));
}

export function printAgentHeader(name, icon) {
  const label = icon ? `${icon}  ${name.toUpperCase()}` : name.toUpperCase();
  const pad = '─'.repeat(Math.max(2, 48 - label.length));
  console.log('\n' + pc.bold(pc.yellow(`── ${label} ──${pad}`)));
}

export function printSynthesisHeader() {
  console.log('\n' + pc.bold(pc.yellow('── COUNCIL SYNTHESIS ────────────────────────────────')));
}

export function printResponse(text) {
  const lines = text.split('\n');
  const out = lines.map(line => {
    if (/^\s*\*{0,2}Next Action:\*{0,2}/i.test(line)) {
      return pc.bold(pc.yellow(line));
    }
    return line;
  });
  console.log('\n' + out.join('\n'));
}

export function printDivider() {
  console.log('\n' + pc.dim('─'.repeat(52)));
}

export function printAgentList(agents) {
  console.log('\n' + pc.bold(pc.yellow('  THE STAIRCASE COUNCIL — Specialist Roster\n')));
  for (const [key, agent] of Object.entries(agents)) {
    const slug = key.toLowerCase();
    console.log(
      `  ${agent.icon}  ` +
      pc.bold(pc.yellow(agent.name)) +
      '  ' +
      pc.dim(`/${slug}`)
    );
    console.log(`      ${pc.dim(agent.title)}`);
    console.log('');
  }
  console.log(pc.dim('  Other commands:'));
  console.log(pc.dim('  /manager  — return to full Council mode'));
  console.log(pc.dim('  /clear    — reset current conversation history'));
  console.log(pc.dim('  /exit     — close the Council'));
  console.log('');
}

export function printModeSwitch(agentName, icon, isManager) {
  if (isManager) {
    console.log('\n' + pc.dim('[Returning to Council mode — full routing active]\n'));
  } else {
    console.log(
      '\n' +
      pc.dim('[Direct line open: ') +
      pc.bold(pc.yellow(`${icon}  ${agentName}`)) +
      pc.dim(']') +
      '\n' +
      pc.dim('  Type /manager to return to Council mode.\n')
    );
  }
}

export function printError(message) {
  console.log('\n' + pc.bold(pc.red('  Error: ')) + message + '\n');
}

export function printClear(name) {
  console.log('\n' + pc.dim(`[${name} history cleared]\n`));
}
