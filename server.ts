import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 503,
      message:
        'AI guidance service requires a valid Gemini API key in Settings > Secrets. Standard branching scenarios and emergency protocols remain fully available.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message:
        'AI guidance is temporarily rate-limited. Please retry in a moment or continue with the guided options below.',
    };
  }
  return {
    status: 502,
    message:
      'Unable to reach the AI guidance service right now. You can continue using the interactive scenario choices and emergency guide.',
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/scenario/evaluate-action', async (req, res) => {
  const { scenarioTitle, sceneContext, studentAction, redFlags } = req.body ?? {};

  if (
    typeof scenarioTitle !== 'string' ||
    typeof sceneContext !== 'string' ||
    typeof studentAction !== 'string' ||
    studentAction.trim().length < 4
  ) {
    res.status(400).json({
      error: 'Please enter a short description of what you would say or do (at least 4 characters).',
    });
    return;
  }

  if (studentAction.trim().length > 600) {
    res.status(400).json({
      error: 'Please keep your action under 600 characters.',
    });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Live AI evaluation is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets. Use the guided choices below to continue the scenario.',
    });
    return;
  }

  try {
    const flagList = Array.isArray(redFlags) ? redFlags.slice(0, 6).join('; ') : '';
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        `Scenario: ${scenarioTitle}`,
        `Current Situation: ${sceneContext}`,
        flagList ? `Relevant Environmental Cues: ${flagList}` : '',
        `Student's Proposed Action: "${studentAction.trim()}"`,
        'Evaluate how safe, realistic, and effective this bystander action is for preventing harm from suspected covert drug exposure. Keep every field concise and practical for a campus awareness kiosk.',
      ]
        .filter(Boolean)
        .join('\n\n'),
      config: {
        systemInstruction:
          'You are a calm, non-judgmental campus public-health and harm-reduction educator running a realistic bystander scenario simulator. Never lecture or scold. Give concrete, practical feedback grounded in bystander safety (Direct, Distract, Delegate), never leaving a potentially drugged person alone, replacing questionable drinks without causing unnecessary confrontation, and calling emergency medical services promptly when warning signs appear.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safetyRating: {
              type: Type.STRING,
              description: 'One of: strong, cautious, risky',
            },
            realismReaction: {
              type: Type.STRING,
              description: '2 sentences describing what happens next in the scene in response to the student action.',
            },
            coachingTip: {
              type: Type.STRING,
              description: '2 concise sentences of practical, non-judgmental public-health coaching.',
            },
            recommendedNextStep: {
              type: Type.STRING,
              description: '1 concrete immediate next action the student should take.',
            },
            awarenessDelta: {
              type: Type.INTEGER,
              description: 'Score delta from 0 to 35 for situational awareness.',
            },
            interventionDelta: {
              type: Type.INTEGER,
              description: 'Score delta from 0 to 35 for bystander intervention effectiveness.',
            },
            urgencyDelta: {
              type: Type.INTEGER,
              description: 'Score delta from 0 to 35 for medical urgency and safety prioritization.',
            },
          },
          required: [
            'safetyRating',
            'realismReaction',
            'coachingTip',
            'recommendedNextStep',
            'awarenessDelta',
            'interventionDelta',
            'urgencyDelta',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const rating =
      parsed.safetyRating === 'strong' || parsed.safetyRating === 'cautious' || parsed.safetyRating === 'risky'
        ? parsed.safetyRating
        : 'cautious';

    res.json({
      safetyRating: rating,
      realismReaction: String(parsed.realismReaction ?? ''),
      coachingTip: String(parsed.coachingTip ?? ''),
      recommendedNextStep: String(parsed.recommendedNextStep ?? ''),
      awarenessDelta: Math.max(0, Math.min(35, Number(parsed.awarenessDelta) || 15)),
      interventionDelta: Math.max(0, Math.min(35, Number(parsed.interventionDelta) || 15)),
      urgencyDelta: Math.max(0, Math.min(35, Number(parsed.urgencyDelta) || 15)),
    });
  } catch (err) {
    const mapped = classifyGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/scenario/debrief', async (req, res) => {
  const { scenarioTitle, decisions, scores } = req.body ?? {};
  if (typeof scenarioTitle !== 'string' || !Array.isArray(decisions) || decisions.length === 0) {
    res.status(400).json({ error: 'Scenario decision history is required for debrief.' });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Personalized AI debrief is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }

  try {
    const formattedTrail = decisions
      .slice(0, 8)
      .map(
        (d: { stepTitle?: string; choiceLabel?: string; rating?: string }, idx: number) =>
          `${idx + 1}. ${d.stepTitle ?? 'Step'}: "${d.choiceLabel ?? ''}" (${d.rating ?? 'recorded'})`
      )
      .join('\n');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Scenario Completed: ${scenarioTitle}\nReadiness Scores: Awareness ${scores?.awareness ?? 0}/100, Intervention ${scores?.intervention ?? 0}/100, Medical Urgency ${scores?.urgency ?? 0}/100\nStudent Decisions:\n${formattedTrail}\n\nProvide a brief, supportive campus safety debrief tailored directly to these exact decisions.`,
      config: {
        systemInstruction:
          'You are a concise, reassuring university harm-reduction educator summarizing a student scenario simulation. Be specific to the decisions listed, never preachy, and emphasize actionable real-world habits.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING, description: 'Short 6-10 word summary headline.' },
            strengthObserved: { type: Type.STRING, description: '1-2 sentences highlighting what the student did well.' },
            keyBlindSpot: { type: Type.STRING, description: '1-2 sentences noting one risk or nuance to sharpen next time.' },
            actionableHabit: { type: Type.STRING, description: '1 concrete habit to remember in real life.' },
          },
          required: ['headline', 'strengthObserved', 'keyBlindSpot', 'actionableHabit'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      headline: String(parsed.headline ?? 'Scenario Debrief Complete'),
      strengthObserved: String(parsed.strengthObserved ?? ''),
      keyBlindSpot: String(parsed.keyBlindSpot ?? ''),
      actionableHabit: String(parsed.actionableHabit ?? ''),
    });
  } catch (err) {
    const mapped = classifyGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/assistant/chat', async (req, res) => {
  const { message, history } = req.body ?? {};
  if (typeof message !== 'string' || message.trim().length < 2) {
    res.status(400).json({ error: 'Please enter a question to ask the safety assistant.' });
    return;
  }
  if (message.trim().length > 800) {
    res.status(400).json({ error: 'Please keep your question under 800 characters.' });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'The AI Guidance Assistant is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets. Use the Learn modules and Get Help Now flow for immediate guidance.',
    });
    return;
  }

  try {
    const safeHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .filter((item: unknown): item is { role: string; text: string } => {
            return (
              typeof item === 'object' &&
              item !== null &&
              typeof (item as { role?: unknown }).role === 'string' &&
              typeof (item as { text?: unknown }).text === 'string'
            );
          })
          .map((item) => `${item.role === 'user' ? 'Student' : 'Educator'}: ${item.text.slice(0, 400)}`)
          .join('\n')
      : '';

    const prompt = [
      safeHistory ? `Recent Conversation:\n${safeHistory}` : '',
      `Student Question: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are the NEXUS SAFE digital campus health educator. Answer questions about covert drug exposure (drink spiking, counterfeit study pills, sedatives like GHB/Rohypnol/ketamine), warning signs, harm reduction, bystander intervention, toxicology testing windows, recovery position, and medical amnesty policies. Tone: calm, factual, non-judgmental, zero stigma, never ask for personal identifying details or confessions. Keep answers concise (3-5 short sentences or a brief bulleted list). If the student indicates someone is currently unconscious, having trouble breathing, severely disoriented right now, or in active danger, set urgentEmergency to true and tell them immediately to call 911 / Campus Safety and open the Get Help Now protocol.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Clear, factual, compassionate response in plain text (short paragraphs or line breaks).',
            },
            urgentEmergency: {
              type: Type.BOOLEAN,
              description: 'True only if the message describes an active, right-now medical or physical safety emergency.',
            },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2 short, helpful follow-up questions the student might want to tap next.',
            },
          },
          required: ['answer', 'urgentEmergency', 'followUpQuestions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      answer: String(parsed.answer ?? ''),
      urgentEmergency: Boolean(parsed.urgentEmergency),
      followUpQuestions: Array.isArray(parsed.followUpQuestions)
        ? parsed.followUpQuestions.slice(0, 2).map((q: unknown) => String(q))
        : [],
    });
  } catch (err) {
    const mapped = classifyGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS SAFE kiosk server running at http://localhost:${PORT}`);
  });
}

startServer();
