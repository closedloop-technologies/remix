import { describe, it } from 'node:test'
import assert from 'node:assert'
import { router } from '../app/router.ts'
import { routes } from '../routes.ts'
import { createBoard } from '../app/models/boards.ts'

describe('Trello Demo - Cards', () => {
  it('should create a card in a board', async () => {
    // Create a board first
    let board = createBoard({ title: 'Test Board', color: '#3992ff' })

    let formData = new FormData()
    formData.append('title', 'Test Card')
    formData.append('description', 'This is a test card')

    let response = await router.fetch(
      new Request('http://localhost' + routes.cards.create.href({ boardId: String(board.id) }), {
        method: 'POST',
        body: formData,
      })
    )

    assert.strictEqual(response.status, 302)
    assert.ok(response.headers.get('location')?.includes(`/boards/${board.id}`))
  })

  it('should update a card', async () => {
    // Create a board and card
    let board = createBoard({ title: 'Test Board', color: '#3992ff' })
    
    let createFormData = new FormData()
    createFormData.append('title', 'Original Title')
    
    await router.fetch(
      new Request('http://localhost' + routes.cards.create.href({ boardId: String(board.id) }), {
        method: 'POST',
        body: createFormData,
      })
    )

    // Update the card (assuming it's card ID 1)
    let updateFormData = new FormData()
    updateFormData.append('title', 'Updated Title')
    updateFormData.append('description', 'Updated description')

    let response = await router.fetch(
      new Request('http://localhost' + routes.cards.update.href({ boardId: String(board.id), cardId: '1' }), {
        method: 'PUT',
        body: updateFormData,
      })
    )

    assert.strictEqual(response.status, 302)
  })

  it('should reorder cards via API', async () => {
    let board = createBoard({ title: 'Test Board', color: '#3992ff' })

    let response = await router.fetch(
      new Request('http://localhost' + routes.api.reorderCards.href(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId: board.id,
          cardIds: [3, 1, 2],
        }),
      })
    )

    assert.strictEqual(response.status, 200)
    
    let json = await response.json()
    assert.strictEqual(json.success, true)
  })
})
