import type { IncomingMessage, ServerResponse } from 'node:http'
import { GoogleGenAI } from '@google/genai'
import { extractText, getDocumentProxy } from 'unpdf'
import { ExtractRequestSchema } from './_lib/schemas'
import { HttpError, rateLimit, readJsonBody, sendError, sendJson } from './_lib/http'

export const config = { maxDuration: 90 }

const MAX_BODY_BYTES = 8 * 1024 * 1024
const MAX_CHARS = 20_000

export default async function handler(req: IncomingMessage & { method?: string }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido.')
    return
  }

  try {
    rateLimit(req, 'extract', 10)
    const body = ExtractRequestSchema.parse(await readJsonBody(req, MAX_BODY_BYTES))
    const bytes = Buffer.from(body.dataBase64, 'base64')
    if (!bytes.length) throw new HttpError(400, 'EMPTY_FILE', 'El archivo está vacío.')

    if (body.kind === 'pdf') {
      if (body.mimeType !== 'application/pdf') {
        sendError(res, 400, 'INVALID_TYPE', 'El archivo no parece un PDF.')
        return
      }
      const pdf = await getDocumentProxy(new Uint8Array(bytes))
      const result = await extractText(pdf, { mergePages: true })
      const texto = (Array.isArray(result.text) ? result.text.join('\n') : result.text)
        .replace(/\u0000/g, '')
        .trim()
      if (texto.length < 40) {
        sendError(
          res,
          422,
          'NO_TEXT',
          'El PDF no tiene texto seleccionable (parece escaneado). Sube una imagen de la oferta para leerla con visión.',
        )
        return
      }
      sendJson(res, 200, { texto: texto.slice(0, MAX_CHARS), source: 'pdf' })
      return
    }

    const key = (process.env.GEMINI_API_KEY ?? '').trim()
    if (!key) {
      sendError(res, 503, 'MISSING_KEY', 'Para leer una imagen hace falta configurar GEMINI_API_KEY.')
      return
    }
    if (!body.mimeType.startsWith('image/')) {
      sendError(res, 400, 'INVALID_TYPE', 'El archivo no es una imagen compatible.')
      return
    }

    const ai = new GoogleGenAI({ apiKey: key })
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: { mimeType: body.mimeType, data: body.dataBase64 },
        },
        {
          text: 'Transcribe literalmente el texto de esta imagen de una oferta de empleo. Conserva títulos, listas y requisitos. Devuelve solo el texto, sin comentarios.',
        },
      ],
      config: {
        maxOutputTokens: 4000,
        temperature: 0.1,
        httpOptions: { timeout: 85_000 },
      },
    })
    const texto = (response.text ?? '').trim()
    if (texto.length < 20) {
      sendError(res, 422, 'NO_TEXT', 'No se ha podido leer texto suficiente en la imagen.')
      return
    }
    sendJson(res, 200, { texto: texto.slice(0, MAX_CHARS), source: 'vision' })
  } catch (error) {
    if (error instanceof HttpError) {
      sendError(res, error.status, error.code, error.message)
      return
    }
    console.error('[api/extract]', error instanceof Error ? error.message : error)
    sendError(res, 422, 'EXTRACT_ERROR', 'No hemos podido leer ese archivo. Prueba a pegar el texto de la oferta.')
  }
}
