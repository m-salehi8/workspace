// Server-side AI Architect service for "Tell Me to Build" ("بهم بگو تا بسازم").
// Uses @google/genai Interactions API (ai.interactions.create) with structured JSON output.

const VALID_THEMES = ['sky', 'indigo', 'coral', 'teal', 'emerald', 'rose'];
const VALID_ACCESSORIES = ['glasses', 'hexhud', 'beret', 'headphones', 'sprout', 'radar', 'stylus', 'star'];
const VALID_TOOL_KINDS = [
  'custom',
  'research.interview',
  'research.source',
  'research.market',
  'analysis.stats',
  'analysis.change',
  'analysis.pattern',
  'design.palette',
  'design.brief',
  'design.layout',
  'writing.outline',
  'writing.draft',
  'writing.count',
  'writing.summary',
  'writing.publish',
  'writing.checklist',
  'planning.week',
  'planning.list',
  'planning.milestone',
  'qa.audit',
  'qa.checklist',
  'growth.copy',
  'growth.channels',
];

const ARCHITECT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description:
        'Natural, helpful conversational reply in the user language (Persian if lang=fa, English if lang=en). Analyze the prompt, explain your reasoning, ask 1 concise clarifying question when helpful, or describe the proposed blueprint.',
    },
    analysis: {
      type: 'object',
      properties: {
        detectedIntent: {
          type: 'string',
          enum: ['bot', 'room', 'workflow', 'workspace', 'clarify'],
          description: 'Primary architectural intent detected from the user message.',
        },
        summary: {
          type: 'string',
          description: 'One concise sentence summarizing the analyzed user goal.',
        },
        suggestedFollowUps: {
          type: 'array',
          items: { type: 'string' },
          description: '2 to 3 short follow-up prompt ideas the user can click to refine or extend the design.',
        },
      },
      required: ['detectedIntent', 'summary', 'suggestedFollowUps'],
    },
    proposals: {
      type: 'array',
      description:
        '0 to 3 concrete, actionable proposals the user can add directly to their workspace or room. Omit or leave empty only when asking a clarifying question before proposing.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Short unique identifier like prop-1' },
          kind: {
            type: 'string',
            enum: ['bot', 'room', 'workflow', 'workspace'],
            description: 'What entity this proposal creates.',
          },
          title: { type: 'string', description: 'Short display title of the proposal card.' },
          rationale: { type: 'string', description: 'Why this proposal fits the user request.' },
          targetRoomId: {
            type: 'string',
            description:
              'For kind=bot only: exact ID of an existing room from the workspace context that best fits this bot, or empty string if none.',
          },
          connectFromRoomId: {
            type: 'string',
            description:
              'For kind=room only: exact ID of an existing room in the active workflow to connect from, or empty string.',
          },
          bot: {
            type: 'object',
            description: 'Required when kind=bot.',
            properties: {
              name: { type: 'string' },
              desc: { type: 'string' },
              kind: { type: 'string', enum: VALID_TOOL_KINDS },
              accessory: { type: 'string', enum: VALID_ACCESSORIES },
            },
            required: ['name', 'desc', 'kind', 'accessory'],
          },
          room: {
            type: 'object',
            description: 'Required when kind=room.',
            properties: {
              title: { type: 'string' },
              role: { type: 'string' },
              theme: { type: 'string', enum: VALID_THEMES },
              tools: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    desc: { type: 'string' },
                    kind: { type: 'string', enum: VALID_TOOL_KINDS },
                    accessory: { type: 'string', enum: VALID_ACCESSORIES },
                  },
                  required: ['name', 'desc', 'kind', 'accessory'],
                },
              },
            },
            required: ['title', 'role', 'theme', 'tools'],
          },
          workflow: {
            type: 'object',
            description: 'Required when kind=workflow.',
            properties: {
              name: { type: 'string' },
              brief: { type: 'string' },
              rooms: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    key: { type: 'string', description: 'Local room key like r1, r2' },
                    title: { type: 'string' },
                    role: { type: 'string' },
                    theme: { type: 'string', enum: VALID_THEMES },
                    tools: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          name: { type: 'string' },
                          desc: { type: 'string' },
                          kind: { type: 'string', enum: VALID_TOOL_KINDS },
                          accessory: { type: 'string', enum: VALID_ACCESSORIES },
                        },
                        required: ['name', 'desc', 'kind', 'accessory'],
                      },
                    },
                  },
                  required: ['key', 'title', 'role', 'theme', 'tools'],
                },
              },
              edges: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    from: { type: 'string', description: 'Source room key' },
                    to: { type: 'string', description: 'Destination room key' },
                  },
                  required: ['from', 'to'],
                },
              },
            },
            required: ['name', 'brief', 'rooms', 'edges'],
          },
          workspace: {
            type: 'object',
            description: 'Required when kind=workspace.',
            properties: {
              name: { type: 'string' },
              ownerRole: { type: 'string' },
              workflowName: { type: 'string' },
              brief: { type: 'string' },
              rooms: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    key: { type: 'string', description: 'Local room key like r1, r2' },
                    title: { type: 'string' },
                    role: { type: 'string' },
                    theme: { type: 'string', enum: VALID_THEMES },
                    tools: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          name: { type: 'string' },
                          desc: { type: 'string' },
                          kind: { type: 'string', enum: VALID_TOOL_KINDS },
                          accessory: { type: 'string', enum: VALID_ACCESSORIES },
                        },
                        required: ['name', 'desc', 'kind', 'accessory'],
                      },
                    },
                  },
                  required: ['key', 'title', 'role', 'theme', 'tools'],
                },
              },
              edges: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    from: { type: 'string' },
                    to: { type: 'string' },
                  },
                  required: ['from', 'to'],
                },
              },
            },
            required: ['name', 'workflowName', 'brief', 'rooms', 'edges'],
          },
        },
        required: ['id', 'kind', 'title', 'rationale'],
      },
    },
  },
  required: ['reply', 'analysis', 'proposals'],
};

let cachedAiClient = null;
let cachedApiKey = null;

async function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  if (cachedAiClient && cachedApiKey === apiKey) {
    return cachedAiClient;
  }
  const { GoogleGenAI } = await import('@google/genai');
  cachedAiClient = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  cachedApiKey = apiKey;
  return cachedAiClient;
}

function buildSystemInstruction(lang, context) {
  const isFa = lang !== 'en';
  const langRule = isFa
    ? 'Respond entirely in natural, clear, professional Persian (Farsi). Technical product names (Figma, Notion, Linear, GitHub, SQL, Slack, Mixpanel, Sentry) may remain in Latin.'
    : 'Respond entirely in natural, clear, concise English.';

  const ctxLines = [];
  if (context && context.hasWorkspace) {
    ctxLines.push(`Active Workspace: "${context.workspaceName}"`);
    if (context.activeWorkflow) {
      ctxLines.push(
        `Active Workflow: "${context.activeWorkflow.name}" (brief: "${context.activeWorkflow.brief || ''}", rooms count: ${context.activeWorkflow.rooms.length}/6)`
      );
      if (context.activeWorkflow.rooms.length > 0) {
        ctxLines.push('Existing Rooms in Active Workflow:');
        for (const r of context.activeWorkflow.rooms) {
          ctxLines.push(
            `  - id="${r.id}", title="${r.title}", role="${r.role}", theme="${r.theme}", bots=${r.toolsCount}/4 [${(r.toolNames || []).join(', ')}]`
          );
        }
      } else {
        ctxLines.push('Active workflow currently has 0 rooms.');
      }
    } else {
      ctxLines.push('Active workspace currently has no workflows.');
    }
  } else {
    ctxLines.push('User currently has NO workspace yet (empty onboarding state).');
  }

  return [
    'You are the Studio Architect for Nova Studio — a multi-agent workspace platform where teams organize Workspaces, Workflows, Agent Rooms (up to 6 rooms per workflow, connected as a DAG with no cycles), and Agent Bots/Tools (up to 4 bots per room).',
    langRule,
    'Your role is the "Tell Me to Build" ("بهم بگو تا بسازم") interactive architect:',
    '1. Carefully analyze the user prompt and the conversation history.',
    '2. Think through whether the user wants: a single Agent Bot (kind="bot") to add into a room, a specialized Agent Room (kind="room") with 2-4 bots to add into the current workflow, a multi-room Workflow (kind="workflow"), or a complete Workspace (kind="workspace") with an initial workflow and 2-4 connected rooms.',
    '3. If the user currently has NO workspace, default to proposing kind="workspace" so they can launch immediately (or ask 1 brief clarifying question if their prompt is completely empty/ambiguous like "hi").',
    '4. If the user has a workspace and gives a clear request (even short, like "add an SEO room", "create a QA bot", "build a marketing workspace", "یک اتاق سئو بساز", "یک بات تحلیلگر اضافه کن"), ALWAYS include 1-2 concrete, ready-to-add proposals in `proposals` AND also ask 1 helpful follow-up question in `reply` so they can refine before or after adding.',
    '5. When proposing a bot (kind="bot"), pick the best matching existing room ID for `targetRoomId` if one exists and has < 4 bots; otherwise leave `targetRoomId` empty.',
    '6. When proposing a room (kind="room"), pick a sensible upstream existing room ID for `connectFromRoomId` if appropriate, and include 2-3 realistic, domain-specific bots inside `room.tools`.',
    '7. Ensure all DAG edges in workflow/workspace proposals are strictly acyclic (e.g., r1 -> r2 -> r3, or r1 -> r2, r1 -> r3, r2 -> r4, r3 -> r4). Never create cycles. Maximum 4 rooms per initial workspace/workflow proposal, maximum 4 tools per room.',
    '8. Keep `reply` concise (2-5 sentences), warm, and practical—no fluff, no markdown tables, no code blocks.',
    '',
    'Current Workspace Snapshot:',
    ...ctxLines,
  ].join('\n');
}

function buildInputTranscript(messages) {
  const safe = Array.isArray(messages) ? messages.slice(-12) : [];
  if (safe.length === 1 && safe[0].role === 'user') {
    return String(safe[0].text || '').trim();
  }
  const lines = safe.map((m) => {
    const label = m.role === 'assistant' ? 'Architect' : 'User';
    return `${label}: ${String(m.text || '').trim()}`;
  });
  return `Conversation so far:\n${lines.join('\n')}\n\nRespond to the latest User message with updated analysis and proposals.`;
}

function parseJsonSafely(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('Empty response from model');
  try {
    return JSON.parse(trimmed);
  } catch {
    const cleaned = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    return JSON.parse(cleaned);
  }
}

async function runArchitectTurn({ messages, lang = 'fa', context = {}, clientOverride = null }) {
  if (!Array.isArray(messages) || messages.length === 0) {
    const err = new Error('messages array is required');
    err.statusCode = 400;
    err.code = 'INVALID_INPUT';
    throw err;
  }
  const latest = messages[messages.length - 1];
  if (!latest || typeof latest.text !== 'string' || !latest.text.trim()) {
    const err = new Error('Latest message text must be a non-empty string');
    err.statusCode = 400;
    err.code = 'INVALID_INPUT';
    throw err;
  }

  const ai = clientOverride || (await getGenAIClient());
  const systemInstruction = buildSystemInstruction(lang, context);
  const input = buildInputTranscript(messages);

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: ARCHITECT_RESPONSE_SCHEMA,
    },
    store: false,
  });

  const parsed = parseJsonSafely(interaction.output_text);
  return {
    reply: typeof parsed.reply === 'string' ? parsed.reply : '',
    analysis: {
      detectedIntent: parsed.analysis?.detectedIntent || 'clarify',
      summary: typeof parsed.analysis?.summary === 'string' ? parsed.analysis.summary : '',
      suggestedFollowUps: Array.isArray(parsed.analysis?.suggestedFollowUps)
        ? parsed.analysis.suggestedFollowUps.filter((s) => typeof s === 'string' && s.trim()).slice(0, 3)
        : [],
    },
    proposals: Array.isArray(parsed.proposals) ? parsed.proposals.slice(0, 3) : [],
  };
}

module.exports = {
  ARCHITECT_RESPONSE_SCHEMA,
  buildSystemInstruction,
  buildInputTranscript,
  runArchitectTurn,
};
