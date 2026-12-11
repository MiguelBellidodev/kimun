import type { IncomingMessage, ServerResponse } from 'node:http'

export class HttpError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

export function sendError(res: ServerResponse, status: number, code: string, message: string) {
  sendJson(res, status, { error: { code, message } })
}

export async function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  const parsed = (req as IncomingMessage & { body?: unknown }).body
  if (parsed !== undefined) {
    const size = Buffer.byteLength(JSON.stringify(parsed))
    if (size > maxBytes) throw new HttpError(413, 'BODY_TOO_LARGE', 'La petición es demasiado grande.')
    return parsed
  }

  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buffer.length
    if (total > maxBytes) throw new HttpError(413, 'BODY_TOO_LARGE', 'La petición es demasiado grande.')
    chunks.push(buffer)
  }
  if (!total) throw new HttpError(400, 'EMPTY_BODY', 'Falta el cuerpo de la petición.')
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'El cuerpo no es JSON válido.')
  }
}

export function clientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for']
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return (raw?.split(',')[0] ?? req.socket?.remoteAddress ?? 'desconocida').trim()
}

const hits = new Map<string, number[]>()

/** Límite simple por IP en memoria del proceso (cada instancia serverless es independiente). */
export function rateLimit(req: IncomingMessage, key: string, limit: number, windowMs = 60_000) {
  const ip = clientIp(req)
  const now = Date.now()
  const bucket = `${key}:${ip}`
  const recent = (hits.get(bucket) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    const retry = Math.ceil((windowMs - (now - recent[0])) / 1000)
    throw new HttpError(429, 'RATE_LIMITED', `Demasiadas peticiones. Prueba de nuevo en ${retry} s.`)
  }
  recent.push(now)
  hits.set(bucket, recent)
  if (hits.size > 500) {
    for (const [k, v] of hits) {
      if (!v.some((t) => now - t < windowMs)) hits.delete(k)
    }
  }
}
