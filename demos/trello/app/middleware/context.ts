import type { Middleware } from '@remix-run/fetch-router'
import { AsyncLocalStorage } from 'node:async_hooks'

export interface AppContext {
  requestId: string
}

let storage = new AsyncLocalStorage<AppContext>()

export let storeContext: Middleware = (context, next) => {
  let appContext: AppContext = {
    requestId: crypto.randomUUID(),
  }

  return storage.run(appContext, () => next())
}

export function getContext(): AppContext {
  let context = storage.getStore()
  if (!context) {
    throw new Error('Context not available')
  }
  return context
}
