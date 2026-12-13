// fetch wrapper. Sends the player token if there is one and throws ApiError on non-2xx.
//   api('/leaderboard')
//   api('/runs', { method: 'POST', body: {} })
//   api('/admin/questions', { adminKey })
import { getIdentity } from './identity.ts'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'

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
