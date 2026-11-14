import { db } from './db.ts'

export interface Card {
  id: number
  board_id: number
  title: string
  description: string | null
  position: number
  created_at: number
  updated_at: number
}

export interface CreateCardData {
  board_id: number
  title: string
  description?: string
}

export interface UpdateCardData {
  title?: string
  description?: string
  position?: number
}

export function getCardsByBoardId(boardId: number): Card[] {
  let stmt = db.prepare('SELECT * FROM cards WHERE board_id = ? ORDER BY position ASC, created_at ASC')
  return stmt.all(boardId) as Card[]
}

export function getCardById(id: number): Card | undefined {
  let stmt = db.prepare('SELECT * FROM cards WHERE id = ?')
  return stmt.get(id) as Card | undefined
}

export function createCard(data: CreateCardData): Card {
  // Get the next position for this board
  let posStmt = db.prepare('SELECT COALESCE(MAX(position), -1) + 1 as next_pos FROM cards WHERE board_id = ?')
  let { next_pos } = posStmt.get(data.board_id) as { next_pos: number }

  let stmt = db.prepare(`
    INSERT INTO cards (board_id, title, description, position)
    VALUES (?, ?, ?, ?)
  `)
  
  let result = stmt.run(data.board_id, data.title, data.description || null, next_pos)
  
  return getCardById(result.lastInsertRowid as number)!
}

export function updateCard(id: number, data: UpdateCardData): Card | undefined {
  let card = getCardById(id)
  if (!card) return undefined

  let updates: string[] = []
  let values: any[] = []

  if (data.title !== undefined) {
    updates.push('title = ?')
    values.push(data.title)
  }

  if (data.description !== undefined) {
    updates.push('description = ?')
    values.push(data.description)
  }

  if (data.position !== undefined) {
    updates.push('position = ?')
    values.push(data.position)
  }

  if (updates.length === 0) return card

  updates.push('updated_at = unixepoch()')
  values.push(id)

  let stmt = db.prepare(`
    UPDATE cards
    SET ${updates.join(', ')}
    WHERE id = ?
  `)

  stmt.run(...values)
  return getCardById(id)
}

export function deleteCard(id: number): boolean {
  let stmt = db.prepare('DELETE FROM cards WHERE id = ?')
  let result = stmt.run(id)
  return result.changes > 0
}

export function reorderCards(boardId: number, cardIds: number[]): void {
  let stmt = db.prepare('UPDATE cards SET position = ?, updated_at = unixepoch() WHERE id = ? AND board_id = ?')
  
  let transaction = db.transaction((ids: number[]) => {
    ids.forEach((cardId, index) => {
      stmt.run(index, cardId, boardId)
    })
  })
  
  transaction(cardIds)
}
