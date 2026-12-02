import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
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

interface DescribeRequestBody {
  imageBase64?: string;
  mimeType?: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  function isTransientError(message: string): boolean {
    const lower = message.toLowerCase();
    return (
      lower.includes('503') ||
      lower.includes('unavailable') ||
      lower.includes('high demand') ||
      lower.includes('overloaded') ||
      lower.includes('500') ||
      lower.includes('internal') ||
      lower.includes('etimedout') ||
      lower.includes('econnreset')
    );
  }

  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  app.post('/api/describe-image', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as DescribeRequestBody;
      const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType =
        typeof body.mimeType === 'string' && ALLOWED_MIME_TYPES.has(body.mimeType)
          ? body.mimeType
          : 'image/jpeg';

      if (!rawBase64) {
        res.status(400).json({ error: 'No se recibió ninguna imagen válida para analizar.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            'Falta la clave GEMINI_API_KEY en el servidor. Configúrala en Settings > Secrets.',
        });
        return;
      }

      const systemInstruction = [
        'You are an expert photography director preparing concise scene descriptions for AI image-to-image relighting and seasonal editing prompts.',
        'Analyze the uploaded photograph and return a JSON object with 4 fields:',
        '- subjectEn: A concise, accurate English phrase (8 to 20 words) describing ONLY the core physical subject, people (count, general attire/action without inventing details), buildings, trees, streets, or landscape elements.',
        '- subjectEs: Natural Spanish translation of subjectEn (8 to 20 words).',
        '- preservationEn: A short English preservation phrase (6 to 16 words) starting with "maintaining" or "preserving" that highlights the key visual anchors seen in this specific photo (e.g., silhouettes, building facades, signs, people poses, reflections).',
        '- preservationEs: Natural Spanish translation of preservationEn starting with "manteniendo" or "preservando".',
        'IMPORTANT: Do NOT mention lighting conditions (golden hour, overcast, etc.), weather (rain, snow, fog), or season names unless snow/rain is physically part of permanent objects, because the user will apply their own lighting, weather, and seasonal overrides.',
      ].join(' ');

      const schema = {
        type: Type.OBJECT,
        properties: {
          subjectEn: {
            type: Type.STRING,
            description: 'Concise base scene description in English without lighting or weather terms.',
          },
          subjectEs: {
            type: Type.STRING,
            description: 'Concise base scene description in Spanish without lighting or weather terms.',
          },
          preservationEn: {
            type: Type.STRING,
            description: 'Short English phrase highlighting key silhouettes/structures/signs/poses to preserve.',
          },
          preservationEs: {
            type: Type.STRING,
            description: 'Short Spanish phrase highlighting key silhouettes/structures/signs/poses to preserve.',
          },
        },
        required: ['subjectEn', 'subjectEs', 'preservationEn', 'preservationEs'],
      };

      const attemptConfigs: Array<{ model: string; thinkingLevel?: ThinkingLevel; delayMs: number }> = [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 900 },
        { model: 'gemini-3.1-flash-lite', delayMs: 1200 },
        { model: 'gemini-3.1-flash-lite', delayMs: 2000 },
      ];

      let lastErr: unknown = null;
      let rawText = '';

      for (const attempt of attemptConfigs) {
        if (attempt.delayMs > 0) {
          await sleep(attempt.delayMs);
        }
        try {
          const response = await ai.models.generateContent({
            model: attempt.model,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: rawBase64,
                  },
                },
                {
                  text: 'Describe the base scene of this photograph in English and Spanish for seasonal and lighting prompt generation.',
                },
              ],
            },
            config: {
              systemInstruction,
              ...(attempt.thinkingLevel
                ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
                : {}),
              responseMimeType: 'application/json',
              responseSchema: schema,
            },
          });

          rawText = (response.text ?? '').trim();
          if (rawText) {
            lastErr = null;
            break;
          }
        } catch (err: unknown) {
          lastErr = err;
          const errMsg = err instanceof Error ? err.message : String(err);
          if (!isTransientError(errMsg)) {
            throw err;
          }
        }
      }

      if (lastErr) {
        throw lastErr;
      }

      if (!rawText) {
        res.status(502).json({ error: 'Gemini devolvió una respuesta vacía.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        subjectEn?: string;
        subjectEs?: string;
        preservationEn?: string;
        preservationEs?: string;
      };

      res.json({
        subjectEn: (parsed.subjectEn ?? '').trim(),
        subjectEs: (parsed.subjectEs ?? '').trim(),
        preservationEn: (parsed.preservationEn ?? '').trim(),
        preservationEs: (parsed.preservationEs ?? '').trim(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error inesperado al analizar la imagen.';
      console.error('Gemini describe-image error:', err);

      if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error:
            'La clave de API de Gemini no es válida o no tiene permisos. Verifica Settings > Secrets.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Se alcanzó el límite de solicitudes de Gemini. Inténtalo de nuevo en unos segundos.',
        });
        return;
      }
      if (isTransientError(message)) {
        res.status(503).json({
          error:
            'El servicio de Gemini tiene alta demanda temporal. Pulsa "Reanalizar imagen" en unos segundos.',
        });
        return;
      }

      res.status(500).json({
        error: `No se pudo describir la imagen con Gemini: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
