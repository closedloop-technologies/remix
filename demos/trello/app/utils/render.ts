import type { Remix } from '@remix-run/dom'
import { renderToStream } from '@remix-run/dom/server'
import { html } from '@remix-run/fetch-router'

export function render(element: Remix.RemixElement, init?: ResponseInit): Response {
  return html(renderToStream(element), init)
}
