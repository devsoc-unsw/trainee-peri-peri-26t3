import { useEffect, useState } from 'react'

import { api } from '../api.ts'
import { loadTransition, type LoadEvent, type LoadState } from './lifecycles.ts'
import { createRequestGate, useMachine } from './useMachine.ts'

// Key the component by resource so a new period or run never shows the previous data.
export function useResource<T>(path: string, refreshMs?: number) {
  const [gate] = useState(createRequestGate)
  const [state, dispatch] = useMachine<LoadState<T>, LoadEvent<T>>(
    { status: 'loading', requestId: 0 },
    loadTransition,
  )

  useEffect(() => {
    let timer: number
    async function load() {
      const requestId = gate.next()
      dispatch({ type: 'start', requestId })
      try {
        const data = await api<T>(path)
        if (!gate.isCurrent(requestId)) return
        dispatch({ type: 'resolve', data, requestId })
      } catch (error) {
        if (!gate.isCurrent(requestId)) return
        dispatch({ type: 'reject', error, requestId })
      }
      if (refreshMs) timer = window.setTimeout(load, refreshMs)
    }
    void load()
    return () => {
      gate.invalidate()
      window.clearTimeout(timer)
    }
  }, [dispatch, gate, path, refreshMs])

  return state
}
