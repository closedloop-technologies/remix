import type { InferRouteHandler } from '@remix-run/fetch-router'
import * as fs from 'node:fs'
import * as path from 'node:path'

import { routes } from '../routes.ts'

export let assets: InferRouteHandler<typeof routes.assets> = ({ params }) => {
  let filePath = path.join(process.cwd(), 'public', 'assets', params.path)
  
  if (!fs.existsSync(filePath)) {
    return new Response('Not Found', { status: 404 })
  }

  let content = fs.readFileSync(filePath)
  let ext = path.extname(filePath)
  let contentType = 'application/octet-stream'

  if (ext === '.js') contentType = 'application/javascript'
  else if (ext === '.css') contentType = 'text/css'
  else if (ext === '.json') contentType = 'application/json'
  else if (ext === '.png') contentType = 'image/png'
  else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg'
  else if (ext === '.svg') contentType = 'image/svg+xml'

  return new Response(content, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
