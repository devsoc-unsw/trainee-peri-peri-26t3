import { assertNever } from './useMachine.ts'

export type LoadState<T> =
  | { status: 'loading'; requestId: number }
  | { status: 'failed'; requestId: number; error: unknown }
  | { status: 'ready' | 'refreshing' | 'stale'; requestId: number; data: T }

export type LoadEvent<T> =
  | { type: 'start'; requestId: number }
  | { type: 'resolve'; requestId: number; data: T }
  | { type: 'reject'; requestId: number; error: unknown }

export function loadTransition<T>(state: LoadState<T>, event: LoadEvent<T>): LoadState<T> {
  const { requestId } = event
  if (event.type !== 'start' && (requestId !== state.requestId ||
      (state.status !== 'loading' && state.status !== 'refreshing'))) return state

  switch (event.type) {
    case 'start':
      if (requestId <= state.requestId) return state
      return 'data' in state
        ? { status: 'refreshing', requestId, data: state.data }
        : { status: 'loading', requestId }
    case 'resolve':
      return { status: 'ready', requestId, data: event.data }
    case 'reject':
      return 'data' in state
        ? { status: 'stale', requestId, data: state.data }
        : { status: 'failed', requestId, error: event.error }
    default:
      return assertNever(event)
  }
}

export type NameState =
  | { status: 'editing'; nickname: string }
  | { status: 'saving'; nickname: string; requestId: number }
  | { status: 'failed'; nickname: string; error: string }

export type NameEvent =
  | { type: 'edit'; nickname: string }
  | { type: 'submit'; requestId: number }
  | { type: 'reject'; requestId: number; error: string }

export function nameTransition(state: NameState, event: NameEvent): NameState {
  switch (event.type) {
    case 'edit':
      return state.status === 'saving' ? state : { status: 'editing', nickname: event.nickname }
    case 'submit':
      return state.status === 'saving' ? state : { status: 'saving', nickname: state.nickname, requestId: event.requestId }
    case 'reject':
      if (state.status !== 'saving' || state.requestId !== event.requestId) return state
      return { status: 'failed', nickname: state.nickname, error: event.error }
    default:
      return assertNever(event)
  }
}
