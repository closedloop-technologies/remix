import type { RouteHandlers } from '@remix-run/fetch-router'
import { json } from '@remix-run/fetch-router'

import { routes } from '../routes.ts'
import { reorderCards } from './models/cards.ts'

export default {
  reorderCards: async ({ request }) => {
    let data = await request.json()
    let boardId = data.boardId as number
    let cardIds = data.cardIds as number[]

    if (!boardId || !Array.isArray(cardIds)) {
      return json({ error: 'Invalid request' }, { status: 400 })
    }

    reorderCards(boardId, cardIds)
    return json({ success: true })
  },
} satisfies RouteHandlers<typeof routes.api>
