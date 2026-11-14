import { createRouter } from '@remix-run/fetch-router'
import { logger } from '@remix-run/fetch-router/logger-middleware'

import { routes } from '../routes.ts'
import { storeContext } from './middleware/context.ts'

import { home } from './home.tsx'
import boardsHandlers from './boards.tsx'
import cardsHandlers from './cards.tsx'
import apiHandlers from './api.tsx'
import * as publicHandlers from './public.ts'

// Simple no-op upload handler since we don't need file uploads
let uploadHandler = async () => {}

export let router = createRouter({ uploadHandler })

router.use(storeContext)

if (process.env.NODE_ENV === 'development') {
  router.use(logger())
}

router.get(routes.assets, publicHandlers.assets)

router.get(routes.home, home)
router.map(routes.boards, boardsHandlers)
router.map(routes.cards, cardsHandlers)
router.map(routes.api, apiHandlers)
