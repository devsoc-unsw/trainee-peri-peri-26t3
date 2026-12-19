import assert from 'node:assert/strict'
import { test } from 'node:test'

import { loadTransition, nameTransition } from '../src/ui/lifecycles.ts'
import { createRequestGate } from '../src/ui/useMachine.ts'

test('older responses cannot replace scores after a refresh starts', () => {
  const previous = Object.freeze({ status: 'ready', requestId: 1, data: 'first' } as const)
  const refreshing = loadTransition(previous, { type: 'start', requestId: 2 })
  assert.deepEqual(refreshing, { status: 'refreshing', requestId: 2, data: 'first' })
  assert.equal(loadTransition(refreshing, { type: 'resolve', requestId: 1, data: 'old' }), refreshing)
  const stale = loadTransition(refreshing, { type: 'reject', requestId: 2, error: 'offline' })
  assert.deepEqual(stale, { status: 'stale', requestId: 2, data: 'first' })
  assert.equal(loadTransition(stale, { type: 'resolve', requestId: 2, data: 'late' }), stale)
})

test('saving locks the name until this request fails, then editing clears the error', () => {
  const saving = Object.freeze({ status: 'saving', requestId: 2, nickname: 'Nova' } as const)
  assert.equal(nameTransition(saving, { type: 'edit', nickname: 'Other' }), saving)
  assert.equal(nameTransition(saving, { type: 'reject', requestId: 1, error: 'late' }), saving)
  const failed = nameTransition(saving, { type: 'reject', requestId: 2, error: 'busy' })
  assert.deepEqual(failed, { status: 'failed', nickname: 'Nova', error: 'busy' })
  assert.deepEqual(nameTransition(failed, { type: 'edit', nickname: 'Leo' }), { status: 'editing', nickname: 'Leo' })
})

test('cancelling a request invalidates it even after another request starts', () => {
  const gate = createRequestGate()
  const first = gate.next()
  gate.invalidate()
  assert.equal(gate.isCurrent(first), false)
  const next = gate.next()
  assert.ok(next > first)
  assert.equal(gate.isCurrent(first), false)
  assert.equal(gate.isCurrent(next), true)
})
