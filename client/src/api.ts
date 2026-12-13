// fetch wrapper. Sends the player token if there is one and throws ApiError on non-2xx.
//   api('/leaderboard')
//   api('/runs', { method: 'POST', body: {} })
//   api('/admin/questions', { adminKey })
//   api('/admin/questions/import', { method: 'POST', body: csv, contentType: 'text/csv', adminKey })
import { getIdentity } from './identity.ts'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'

export class ApiError extends Error {
  status: number
  code: string
  data?: unknown

  constructor(status: number, code: string, message: string, data?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.data = data
  }
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  contentType?: string
  adminKey?: string
}

function normalizeMediaType(value: string): string {
  return value.split(';', 1)[0].trim().toLowerCase()
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}

  const token = getIdentity()?.token
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (options.adminKey) headers['X-Admin-Key'] = options.adminKey

  let body: BodyInit | undefined
  if (options.body !== undefined) {
    const contentType = options.contentType ?? 'application/json'
    headers['Content-Type'] = contentType
    body = normalizeMediaType(contentType) === 'application/json'
      ? JSON.stringify(options.body)
      : String(options.body)
  }

  const response = await fetch(BASE_URL + path, {
    method: options.method ?? 'GET',
    headers,
    body,
  })

  const mediaType = normalizeMediaType(response.headers.get('content-type') ?? '')

  if (!response.ok) {
    const data = mediaType === 'application/json'
      ? await response.json().catch(() => undefined)
      : undefined
    const errBody = typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : undefined
    throw new ApiError(
      response.status,
      typeof errBody?.code === 'string' ? errBody.code : 'unknown_error',
      typeof errBody?.message === 'string' ? errBody.message : `Request failed with status ${response.status}`,
      data,
    )
  }

  if (response.status === 204) return undefined as T

  if (mediaType === 'application/json') {
    try {
      return (await response.json()) as T
    } catch {
      throw new ApiError(response.status, 'invalid_json', 'Server returned malformed JSON')
    }
  }

  if (mediaType === 'text/csv') {
    return (await response.text()) as T
  }

  throw new ApiError(
    response.status,
    'unexpected_content_type',
    `Unexpected response content type: ${mediaType || 'none'}`,
  )
}
