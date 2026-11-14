import { route, formAction, resources } from '@remix-run/fetch-router'

export let routes = route({
  assets: '/assets/*path',

  // Home page - list all boards
  home: '/',

  // Board routes
  boards: route('/boards', {
    index: { method: 'GET', pattern: '/' },
    create: { method: 'POST', pattern: '/' },
    show: { method: 'GET', pattern: '/:boardId' },
    update: { method: 'PUT', pattern: '/:boardId' },
    destroy: { method: 'DELETE', pattern: '/:boardId' },
  }),

  // Card routes (nested under boards)
  cards: route('/boards/:boardId/cards', {
    create: { method: 'POST', pattern: '/' },
    update: { method: 'PUT', pattern: '/:cardId' },
    destroy: { method: 'DELETE', pattern: '/:cardId' },
    move: { method: 'POST', pattern: '/:cardId/move' },
  }),

  // API endpoints for drag-and-drop
  api: route('/api', {
    reorderCards: { method: 'POST', pattern: '/reorder-cards' },
  }),
})
