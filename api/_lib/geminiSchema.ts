import type { ZodTypeAny } from 'zod'
import { zodToJsonSchema } from 'zod-to-json-schema'

type JsonSchema = Record<string, unknown>

/**
 * Gemini acepta un subconjunto de OpenAPI. Convertimos el JSON Schema de Zod
 * (con $refs ya inlineados) a ese subconjunto: tipos en mayúsculas y solo las
 * claves soportadas, para no provocar un 400 del proveedor.
 */
function convertir(schema: JsonSchema): JsonSchema {
  const type = String(schema.type ?? '').toLowerCase()
  const out: JsonSchema = {}

  if (schema.description) out.description = schema.description
  if (schema.enum && Array.isArray(schema.enum)) {
    out.type = 'STRING'
    out.enum = schema.enum.map(String)
    return out
  }

  switch (type) {
    case 'object': {
      out.type = 'OBJECT'
      const properties = (schema.properties ?? {}) as Record<string, JsonSchema>
      const converted: Record<string, JsonSchema> = {}
      for (const [key, value] of Object.entries(properties)) converted[key] = convertir(value)
      out.properties = converted
      const required = (schema.required as string[] | undefined) ?? []
      if (required.length) out.required = required
      return out
    }
    case 'array': {
      out.type = 'ARRAY'
      out.items = convertir((schema.items ?? { type: 'string' }) as JsonSchema)
      return out
    }
    case 'string':
      out.type = 'STRING'
      return out
    case 'integer':
      out.type = 'INTEGER'
      return out
    case 'number':
      out.type = 'NUMBER'
      return out
    case 'boolean':
      out.type = 'BOOLEAN'
      return out
    case 'null':
      out.type = 'STRING'
      out.nullable = true
      return out
    default: {
      // anyOf/oneOf con null → tipo base nullable.
      const variants = (schema.anyOf ?? schema.oneOf) as JsonSchema[] | undefined
      if (variants?.length) {
        const nonNull = variants.find((v) => v.type !== 'null')
        const base = convertir((nonNull ?? { type: 'string' }) as JsonSchema)
        if (variants.some((v) => v.type === 'null')) base.nullable = true
        return base
      }
      return { type: 'STRING' }
    }
  }
}

export function toGeminiSchema(schema: ZodTypeAny): JsonSchema {
  const json = zodToJsonSchema(schema, {
    $refStrategy: 'none',
    target: 'openApi3',
  }) as JsonSchema
  return convertir(json)
}
