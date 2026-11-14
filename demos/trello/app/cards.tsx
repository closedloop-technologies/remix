import type { RouteHandlers } from '@remix-run/fetch-router'
import { json, redirect } from '@remix-run/fetch-router'

import { routes } from '../routes.ts'
import { createCard, updateCard, deleteCard } from './models/cards.ts'

export default {
  use: [],
  handlers: {
    async create({ params, formData }) {
      let boardId = parseInt(params.boardId, 10)
      let title = formData.get('title') as string
      let description = formData.get('description') as string

      if (!title) {
        return json({ error: 'Title is required' }, { status: 400 })
      }

      createCard({ board_id: boardId, title, description })
      return redirect(routes.boards.show.href({ boardId: String(boardId) }))
    },

    async update({ params, formData }) {
      let boardId = parseInt(params.boardId, 10)
      let cardId = parseInt(params.cardId, 10)
      let title = formData.get('title') as string
      let description = formData.get('description') as string

      let card = updateCard(cardId, { title, description })

      if (!card) {
        return json({ error: 'Card not found' }, { status: 404 })
      }

      return redirect(routes.boards.show.href({ boardId: String(boardId) }))
    },

    async destroy({ params }) {
      let boardId = parseInt(params.boardId, 10)
      let cardId = parseInt(params.cardId, 10)

      let success = deleteCard(cardId)

      if (!success) {
        return json({ error: 'Card not found' }, { status: 404 })
      }

      return redirect(routes.boards.show.href({ boardId: String(boardId) }))
    },

    async move({ params, request }) {
      let cardId = parseInt(params.cardId, 10)
      let data = await request.json()
      let position = data.position as number

      let card = updateCard(cardId, { position })

      if (!card) {
        return json({ error: 'Card not found' }, { status: 404 })
      }

      return json({ success: true, card })
    },
  },
} satisfies RouteHandlers<typeof routes.cards>
