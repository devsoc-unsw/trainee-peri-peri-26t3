// A small wrapper around fetch for calling the DevDash server.
//
//   const board = await api('/leaderboards/today')
//   const run = await api('/runs', { method: 'POST', body: {} })
//   const questions = await api('/admin/questions', { adminKey })
//
// It adds the player token (if this device has one), sends and reads JSON, and throws an
// ApiError for anything that isn't a 2xx response. See openapi.yaml for every endpoint.
import { getIdentity } from './identity.ts'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'

/** Thrown when the server replies with an error. `code` comes from the server, e.g. "username_taken". */
export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Only for /admin endpoints. */
  adminKey?: string
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}

  const token = getIdentity()?.token
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (options.adminKey) headers['X-Admin-Key'] = options.adminKey
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(BASE_URL + path, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })

  // 204 No Content has no body to read.
  const data = response.status === 204 ? undefined : await response.json().catch(() => undefined)

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.code ?? 'unknown_error',
      data?.message ?? `Request failed with status ${response.status}`,
    )
  }
  return data as T
}
