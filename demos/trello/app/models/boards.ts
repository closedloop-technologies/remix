import { db } from './db.ts'

export interface Board {
  id: number
  title: string
  color: string
  created_at: number
  updated_at: number
}

export interface CreateBoardData {
  title: string
  color?: string
}

export interface UpdateBoardData {
  title?: string
  color?: string
}

export function getAllBoards(): Board[] {
  let stmt = db.prepare('SELECT * FROM boards ORDER BY created_at DESC')
  return stmt.all() as Board[]
}

export function getBoardById(id: number): Board | undefined {
  let stmt = db.prepare('SELECT * FROM boards WHERE id = ?')
  return stmt.get(id) as Board | undefined
}

export function createBoard(data: CreateBoardData): Board {
  let stmt = db.prepare(`
    INSERT INTO boards (title, color)
    VALUES (?, ?)
  `)
  
  let result = stmt.run(data.title, data.color || '#3b82f6')
  
  return getBoardById(result.lastInsertRowid as number)!
}

export function updateBoard(id: number, data: UpdateBoardData): Board | undefined {
  let board = getBoardById(id)
  if (!board) return undefined

  let updates: string[] = []
  let values: any[] = []

  if (data.title !== undefined) {
    updates.push('title = ?')
    values.push(data.title)
  }

  if (data.color !== undefined) {
    updates.push('color = ?')
    values.push(data.color)
  }

  if (updates.length === 0) return board

  updates.push('updated_at = unixepoch()')
  values.push(id)

  let stmt = db.prepare(`
    UPDATE boards
    SET ${updates.join(', ')}
    WHERE id = ?
  `)

  stmt.run(...values)
  return getBoardById(id)
}

export function deleteBoard(id: number): boolean {
  let stmt = db.prepare('DELETE FROM boards WHERE id = ?')
  let result = stmt.run(id)
  return result.changes > 0
}
