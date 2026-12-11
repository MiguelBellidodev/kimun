import type { IncomingMessage, ServerResponse } from 'node:http'
import { GoogleGenAI } from '@google/genai'
import {
  GenerateBodySchema,
  TASK_OUTPUTS,
  TASK_PAYLOADS,
  type TaskName,
} from './_lib/schemas'
import { buildPrompt } from './_lib/prompts'
import { toGeminiSchema } from './_lib/geminiSchema'
import { HttpError, rateLimit, readJsonBody, sendError, sendJson } from './_lib/http'

export const config = { maxDuration: 90 }

const MAX_BODY_BYTES = 60 * 1024
const MODEL_PRO = 'gemini-2.5-pro'
const MODEL_FLASH = 'gemini-2.5-flash'

const MODEL_BY_TASK: Record<TaskName, string> = {
  analizar: MODEL_PRO,
  syllabus: MODEL_PRO,
  modulo: MODEL_PRO,
  diagnostico: MODEL_PRO,
  evaluarRespuesta: MODEL_FLASH,
  evaluarCodigo: MODEL_PRO,
  mentorChat: MODEL_FLASH,
  planSemanal: MODEL_PRO,
  optimizarCV: MODEL_PRO,
  carta: MODEL_PRO,
  informeEntrevista: MODEL_PRO,
  entrevistadorInverso: MODEL_FLASH,
}

function apiKey(): string {
  const key = process.env.GEMINI_API_KEY ?? ''
  return key.trim()
}

function extractJson(text: string): unknown {
  const limpio = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim()
  try {
    return JSON.parse(limpio)
  } catch {
    const start = limpio.indexOf('{')
    const end = limpio.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return JSON.parse(limpio.slice(start, end + 1))
    }
    throw new Error('El modelo no devolvió JSON parseable.')
  }
}

function mensajeHumano(code: string): string {
  switch (code) {
    case 'MODEL_TIMEOUT':
      return 'El mentor ha tardado demasiado en responder. Tu progreso está a salvo: vuelve a intentarlo.'
    case 'MODEL_BLOCKED':
      return 'La respuesta no se pudo generar por los filtros de seguridad. Reformula el texto e inténtalo de nuevo.'
    case 'RATE_LIMITED':
      return 'Has hecho muchas peticiones seguidas. Espera unos segundos y vuelve a intentarlo.'
    case 'BODY_TOO_LARGE':
      return 'Ese texto es demasiado largo. Reduce la oferta a lo esencial (máximo 60 KB).'
    default:
      return 'El mentor no ha podido completar la respuesta. Inténtalo otra vez; si persiste, revisa tu clave de Gemini.'
  }
}

export default async function handler(req: IncomingMessage & { method?: string }, res: ServerResponse) {
  if (req.method === 'GET') {
    sendJson(res, 200, { configured: Boolean(apiKey()), provider: 'gemini' })
    return
  }

  if (req.method !== 'POST') {
    res.setHeader('allow', 'GET, POST')
    sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido.')
    return
  }

  const key = apiKey()
  if (!key) {
    sendError(
      res,
      503,
      'MISSING_KEY',
      'Falta GEMINI_API_KEY en el servidor. Puedes explorar la app con el curso de ejemplo.',
    )
    return
  }

  try {
    rateLimit(req, 'generate', 20)

    const body = GenerateBodySchema.parse(await readJsonBody(req, MAX_BODY_BYTES))
    const payloadSchema = TASK_PAYLOADS[body.task]
    const parsedPayload = payloadSchema.safeParse(body.payload)
    if (!parsedPayload.success) {
      sendError(res, 400, 'INVALID_PAYLOAD', 'Los datos de la petición no son válidos para esta tarea.')
      return
    }

    const payload = parsedPayload.data as Record<string, unknown>
    const outputSchema = TASK_OUTPUTS[body.task]
    const spec = buildPrompt(body.task, payload)
    const model = MODEL_BY_TASK[body.task]
    const ai = new GoogleGenAI({ apiKey: key })
    const started = Date.now()

    const call = async (extra?: string) => {
      const response = await ai.models.generateContent({
        model,
        contents: extra ? `${spec.user}\n\n${extra}` : spec.user,
        config: {
          systemInstruction: spec.system,
          temperature: spec.temperature,
          topP: 0.95,
          maxOutputTokens: spec.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: toGeminiSchema(outputSchema) as never,
          httpOptions: { timeout: 85_000 },
        },
      })
      return response
    }

    let rawText = ''
    let usage: { promptTokens?: number; outputTokens?: number } | undefined
    let data: unknown = null
    let lastIssue = ''

    for (let intento = 0; intento < 2; intento += 1) {
      const response = await call(
        intento === 0
          ? undefined
          : `Tu respuesta anterior no cumplió el esquema (${lastIssue}).
JSON anterior:
${rawText.slice(0, 12_000)}

Corrige solo lo necesario y devuelve el JSON completo y válido.`,
      )
      rawText = response.text ?? ''
      usage = {
        promptTokens: response.usageMetadata?.promptTokenCount,
        outputTokens: response.usageMetadata?.candidatesTokenCount,
      }

      let parsed: unknown
      try {
        parsed = extractJson(rawText)
      } catch (error) {
        lastIssue = error instanceof Error ? error.message : 'JSON inválido'
        continue
      }

      const check = outputSchema.safeParse(parsed)
      if (check.success) {
        data = check.data
        break
      }
      lastIssue = check.error.issues
        .slice(0, 6)
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')
    }

    if (data === null) {
      sendError(
        res,
        502,
        'INVALID_MODEL_OUTPUT',
        'La respuesta del mentor no cumplió el formato esperado tras reintentarlo.',
      )
      return
    }

    sendJson(res, 200, {
      data,
      meta: { model, task: body.task, ms: Date.now() - started, usage },
    })
  } catch (error) {
    if (error instanceof HttpError) {
      sendError(res, error.status, error.code, error.message || mensajeHumano(error.code))
      return
    }
    const message = error instanceof Error ? error.message : 'Error desconocido'
    console.error('[api/generate]', message)
    if (/timeout|aborted|ETIMEDOUT/i.test(message)) {
      sendError(res, 504, 'MODEL_TIMEOUT', mensajeHumano('MODEL_TIMEOUT'))
      return
    }
    if (/429|quota|rate/i.test(message)) {
      sendError(res, 429, 'RATE_LIMITED', mensajeHumano('RATE_LIMITED'))
      return
    }
    if (/safety|blocked|candidate/i.test(message)) {
      sendError(res, 422, 'MODEL_BLOCKED', mensajeHumano('MODEL_BLOCKED'))
      return
    }
    sendError(res, 502, 'MODEL_ERROR', mensajeHumano('MODEL_ERROR'))
  }
}
