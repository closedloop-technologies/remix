import { describe, it } from 'node:test'
import assert from 'node:assert'
import { router } from '../app/router.ts'
import { routes } from '../routes.ts'

describe('Trello Demo - Boards', () => {
  it('should render home page', async () => {
    let response = await router.fetch(new Request('http://localhost' + routes.home.href()))
    
    assert.strictEqual(response.status, 200)
    
    let html = await response.text()
    assert.ok(html.includes('Your Boards'))
    assert.ok(html.includes('Trello Demo'))
  })

  it('should create a new board', async () => {
    let formData = new FormData()
    formData.append('title', 'Test Board')
    formData.append('color', '#3992ff')

    let response = await router.fetch(
      new Request('http://localhost' + routes.boards.create.href(), {
        method: 'POST',
        body: formData,
      })
    )

    assert.strictEqual(response.status, 302)
    assert.ok(response.headers.get('location')?.includes('/boards/'))
  })

  it('should show a board with cards', async () => {
    // First create a board
    let formData = new FormData()
    formData.append('title', 'My Project')
    formData.append('color', '#8b5cf6')

    let createResponse = await router.fetch(
      new Request('http://localhost' + routes.boards.create.href(), {
        method: 'POST',
        body: formData,
      })
    )

    let location = createResponse.headers.get('location')
    assert.ok(location)

    // Then fetch the board
    let response = await router.fetch(new Request('http://localhost' + location))
    
    assert.strictEqual(response.status, 200)
    
    let html = await response.text()
    assert.ok(html.includes('My Project'))
    assert.ok(html.includes('Cards'))
  })

  it('should return 404 for non-existent board', async () => {
    let response = await router.fetch(
      new Request('http://localhost' + routes.boards.show.href({ boardId: '99999' }))
    )
    
    assert.strictEqual(response.status, 404)
    
    let html = await response.text()
    assert.ok(html.includes('Board Not Found'))
  })
})
