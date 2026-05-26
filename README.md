# The Staircase Council

A multi-agent AI advisory CLI for Staircase Property Group. Seven world-class specialists — driven by Claude — assembled in a terminal.

## The Council

| Icon | Specialist | Domain | Command |
|------|-----------|--------|---------|
| 👁 | The Propagandist | Brand strategy, authority positioning, narrative engineering | `/propagandist` |
| 🔮 | The Oracle | Market research, competitor intelligence, ICP analysis | `/oracle` |
| ⚡ | The Influencer | Copywriting, conversion copy, behavioural influence | `/influencer` |
| 🏗 | The Architect | Funnel design, growth systems, acquisition architecture | `/architect` |
| 📡 | The Publisher | SEO strategy, content planning, topical authority | `/publisher` |
| 🎬 | The Director | Creative direction, brand identity, visual standards | `/director` |
| 📊 | The Analyst | Performance analysis, A/B testing, optimisation | `/analyst` |

## Requirements

- Node.js 18 or higher
- An Anthropic API key

## Installation

```bash
git clone <repo-url>
cd staircase-council
npm install
```

## Configuration

```bash
cp .env.example .env
```

Open `.env` and set your API key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Running

```bash
npm start
```

Or directly:

```bash
node src/index.js
```

## Commands

| Command | Action |
|---------|--------|
| `/agents` | List all specialists and their commands |
| `/<specialist>` | Open a direct line to that specialist (e.g. `/oracle`) |
| `/manager` | Return to full Council mode (Manager routes and synthesises) |
| `/clear` | Reset the current conversation history |
| `/exit` | Close the Council |

## How It Works

**Manager mode (default)**

1. **Route** — a fast API call reads your message and decides which specialist(s) are most relevant, returning a JSON list
2. **Call** — the chosen specialists are called in parallel via `Promise.all`
3. **Synthesise** — if more than one specialist responds, a final synthesis call weaves their outputs into one cohesive reply; if only one was needed, their response is returned directly

**Direct mode**

Type `/oracle` (or any specialist slug) to bypass the Manager and talk directly to that agent. They maintain their own separate conversation history within the session.

**Memory**

Each agent keeps its own conversation history for the session. Manager mode accumulates context across your full conversation. Direct specialist mode is sandboxed per specialist.

## Model

Defaults to `claude-sonnet-4-20250514`. Override via `ANTHROPIC_MODEL` in your `.env`.

## File Structure

```
staircase-council/
├── agents/
│   ├── manager.js          ← Manager system prompt + routing prompt function
│   └── specialists.js      ← All seven specialist configs and prompts
├── src/
│   ├── index.js            ← CLI entry point and conversation loop
│   ├── router.js           ← Routing logic, API calls, synthesis
│   └── formatter.js        ← Terminal output and colour formatting
├── .env.example
├── package.json
└── README.md
```
