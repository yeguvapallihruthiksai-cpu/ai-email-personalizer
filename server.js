import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('FATAL: ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.');
  process.exit(1);
}

const anthropic = new Anthropic();

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '256kb' }));

const MODEL = 'claude-haiku-4-5-20251001';
const MAX_TOKENS = 1024;

function buildPrompt(tone, context) {
  const { prospectName, companyName, jobTitle, industry, painPoints } = context;
  const toneInstructions = {
    aggressive: 'Write in an aggressive, direct tone. Be bold and assertive. Lead with the value proposition and a clear ask. No fluff—get to the point quickly. Professional but high-impact.',
    friendly: 'Write in a friendly, conversational tone. Sound like a peer reaching out, not a salesperson. Warm, approachable, and personable. Use a natural, casual-but-professional voice.',
    curiosity: 'Write in a curiosity-driven tone. Create intrigue without giving everything away. Pose a question or hint at a specific insight relevant to them. Make them want to learn more.',
  };
  const instruction = toneInstructions[tone] || toneInstructions.friendly;
  return `You are an expert B2B cold outreach copywriter. Write ONE cold outreach email only (no subject line unless asked). Keep it under 125 words, 3–5 sentences, one clear call-to-action.

Context:
- Prospect name: ${prospectName}
- Company: ${companyName}
- Job title: ${jobTitle}
- Industry: ${industry}
${painPoints ? `- Pain points / notes: ${painPoints}` : ''}

Tone: ${instruction}

Output only the email body, no labels or extra text.`;
}

app.post('/api/generate', async (req, res) => {
  try {
    const body = req.body || {};
    const prospectName = String(body.prospectName ?? '').trim();
    const companyName = String(body.companyName ?? '').trim();
    const jobTitle = String(body.jobTitle ?? '').trim();
    const industry = String(body.industry ?? '').trim();
    const painPoints = String(body.painPoints ?? '').trim();

    if (!prospectName || !companyName) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Prospect Name and Company Name are required.',
      });
    }

    const context = { prospectName, companyName, jobTitle, industry, painPoints };
    const tones = ['aggressive', 'friendly', 'curiosity'];

    const results = await Promise.all(
      tones.map(async (tone) => {
        const message = await anthropic.messages.create({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          system: 'You output only the requested email body text, nothing else. No markdown, no labels.',
          messages: [{ role: 'user', content: buildPrompt(tone, context) }],
        });
        const text = message.content?.[0]?.type === 'text' ? message.content[0].text : '';
        return { tone, email: text.trim() };
      })
    );

    const variants = {
      aggressive: results.find((r) => r.tone === 'aggressive')?.email ?? '',
      friendly: results.find((r) => r.tone === 'friendly')?.email ?? '',
      curiosity: results.find((r) => r.tone === 'curiosity')?.email ?? '',
    };

    res.json({ variants });
  } catch (err) {
    console.error('Generate error:', err);
    const status = err.status ?? 500;
    const message = err.message ?? 'Failed to generate emails';
    res.status(status).json({ error: 'Generation failed', message });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'An error occurred.' : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
