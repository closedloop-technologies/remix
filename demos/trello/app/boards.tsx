import type { RouteHandlers } from '@remix-run/fetch-router'
import { json, redirect } from '@remix-run/fetch-router'

import { routes } from '../routes.ts'
import { Layout } from './layout.tsx'
import { getAllBoards, getBoardById, createBoard, updateBoard, deleteBoard } from './models/boards.ts'
import { getCardsByBoardId } from './models/cards.ts'
import { render } from './utils/render.ts'

export default {
  use: [],
  handlers: {
    async index() {
      return redirect(routes.home.href())
    },

    async create({ formData }) {
      let title = formData.get('title') as string
      let color = formData.get('color') as string

      if (!title) {
        return json({ error: 'Title is required' }, { status: 400 })
      }

      let board = createBoard({ title, color })
      return redirect(routes.boards.show.href({ boardId: String(board.id) }))
    },

    async show({ params }) {
      let boardId = parseInt(params.boardId, 10)
      let board = getBoardById(boardId)

      if (!board) {
        return render(
          <Layout>
            <div class="card">
              <h1>Board Not Found</h1>
              <p style="margin: 1rem 0;">The board you're looking for doesn't exist.</p>
              <a href={routes.home.href()} class="btn">
                Back to Boards
              </a>
            </div>
          </Layout>,
          { status: 404 },
        )
      }

      let cards = getCardsByBoardId(boardId)

      return render(
        <Layout>
          <div style="margin-bottom: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <div>
                <a
                  href={routes.home.href()}
                  style="color: white; font-size: 0.875rem; margin-bottom: 0.5rem; display: inline-block;"
                >
                  ← Back to Boards
                </a>
                <h1
                  style={`font-size: 2.5rem; font-weight: 700; color: white; border-left: 4px solid ${board.color}; padding-left: 1rem;`}
                >
                  {board.title}
                </h1>
              </div>
              <div style="display: flex; gap: 0.5rem;">
                <button
                  class="btn btn-secondary"
                  type="button"
                  data-action="show-modal"
                  data-target="edit-board-modal"
                >
                  Edit Board
                </button>
                <form method="POST" action={routes.boards.destroy.href({ boardId: String(board.id) })} style="display: inline;">
                  <input type="hidden" name="_method" value="DELETE" />
                  <button
                    type="submit"
                    class="btn btn-danger"
                    data-confirm="Are you sure you want to delete this board? All cards will be lost."
                  >
                    Delete Board
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
              <h2 style="font-size: 1.5rem; font-weight: 600;">Cards</h2>
              <button
                class="btn btn-small"
                type="button"
                data-action="show-modal"
                data-target="new-card-modal"
              >
                + Add Card
              </button>
            </div>

            {cards.length === 0 ? (
              <div style="text-align: center; padding: 2rem; color: #6b7280;">
                <p>No cards yet. Add your first card to get started!</p>
              </div>
            ) : (
              <div id="cards-container" class="cards-container" data-board-id={board.id}>
                {cards.map((card) => (
                  <div class="todo-card" data-card-id={card.id}>
                    <h4>{card.title}</h4>
                    {card.description ? <p>{card.description}</p> : null}
                    <div class="card-actions">
                      <button
                        class="btn btn-small btn-secondary"
                        type="button"
                        data-action="edit-card"
                        data-card-id={card.id}
                        data-card-title={card.title.replace(/'/g, "\\'")}
                        data-card-description={card.description?.replace(/'/g, "\\'") || ''}
                      >
                        Edit
                      </button>
                      <form
                        method="POST"
                        action={routes.cards.destroy.href({ boardId: String(board.id), cardId: String(card.id) })}
                        style="display: inline;"
                      >
                        <input type="hidden" name="_method" value="DELETE" />
                        <button
                          type="submit"
                          class="btn btn-small btn-danger"
                          data-confirm="Delete this card?"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* New Card Modal */}
          <div id="new-card-modal" class="modal-overlay" style="display: none;">
            <div class="modal">
              <h2>Add New Card</h2>
              <form method="POST" action={routes.cards.create.href({ boardId: String(board.id) })}>
                <div class="form-group">
                  <label for="card-title">Title</label>
                  <input type="text" id="card-title" name="title" required placeholder="Card title" />
                </div>

                <div class="form-group">
                  <label for="card-description">Description</label>
                  <textarea
                    id="card-description"
                    name="description"
                    placeholder="Optional description"
                  ></textarea>
                </div>

                <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1.5rem;">
                  <button
                    type="button"
                    class="btn btn-secondary"
                    data-action="hide-modal"
                    data-target="new-card-modal"
                  >
                    Cancel
                  </button>
                  <button type="submit" class="btn">
                    Add Card
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Edit Card Modal */}
          <div id="edit-card-modal" class="modal-overlay" style="display: none;">
            <div class="modal">
              <h2>Edit Card</h2>
              <form id="edit-card-form" method="POST">
                <input type="hidden" name="_method" value="PUT" />
                <div class="form-group">
                  <label for="edit-card-title">Title</label>
                  <input type="text" id="edit-card-title" name="title" required />
                </div>

                <div class="form-group">
                  <label for="edit-card-description">Description</label>
                  <textarea id="edit-card-description" name="description"></textarea>
                </div>

                <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1.5rem;">
                  <button
                    type="button"
                    class="btn btn-secondary"
                    data-action="hide-modal"
                    data-target="edit-card-modal"
                  >
                    Cancel
                  </button>
                  <button type="submit" class="btn">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Edit Board Modal */}
          <div id="edit-board-modal" class="modal-overlay" style="display: none;">
            <div class="modal">
              <h2>Edit Board</h2>
              <form method="POST" action={routes.boards.update.href({ boardId: String(board.id) })}>
                <input type="hidden" name="_method" value="PUT" />
                <div class="form-group">
                  <label for="edit-title">Board Title</label>
                  <input type="text" id="edit-title" name="title" value={board.title} required />
                </div>

                <div class="form-group">
                  <label for="edit-color">Board Color</label>
                  <select id="edit-color" name="color">
                    <option value="#3992ff" selected={board.color === '#3992ff'}>Blue</option>
                    <option value="#8b5cf6" selected={board.color === '#8b5cf6'}>Purple</option>
                    <option value="#e535ab" selected={board.color === '#e535ab'}>Pink</option>
                    <option value="#10b981" selected={board.color === '#10b981'}>Green</option>
                    <option value="#f59e0b" selected={board.color === '#f59e0b'}>Orange</option>
                    <option value="#ef4444" selected={board.color === '#ef4444'}>Red</option>
                  </select>
                </div>

                <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1.5rem;">
                  <button
                    type="button"
                    class="btn btn-secondary"
                    data-action="hide-modal"
                    data-target="edit-board-modal"
                  >
                    Cancel
                  </button>
                  <button type="submit" class="btn">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>

          <script
            innerHTML={`
            // Modal and action handlers
            document.addEventListener('click', (e) => {
              const target = e.target;
              
              // Handle modal show/hide
              if (target.dataset.action === 'show-modal') {
                const modalId = target.dataset.target;
                document.getElementById(modalId).style.display = 'flex';
              } else if (target.dataset.action === 'hide-modal') {
                const modalId = target.dataset.target;
                document.getElementById(modalId).style.display = 'none';
              } else if (target.classList.contains('modal-overlay')) {
                target.style.display = 'none';
              }
              
              // Handle edit card
              else if (target.dataset.action === 'edit-card') {
                const form = document.getElementById('edit-card-form');
                form.action = '/boards/${board.id}/cards/' + target.dataset.cardId;
                document.getElementById('edit-card-title').value = target.dataset.cardTitle;
                document.getElementById('edit-card-description').value = target.dataset.cardDescription;
                document.getElementById('edit-card-modal').style.display = 'flex';
              }
            });
            
            // Handle confirm dialogs
            document.addEventListener('submit', (e) => {
              const target = e.target;
              const submitBtn = target.querySelector('[data-confirm]');
              if (submitBtn && submitBtn.dataset.confirm) {
                if (!confirm(submitBtn.dataset.confirm)) {
                  e.preventDefault();
                }
              }
            });

            // Drag and drop
            let draggedCard = null;

            document.querySelectorAll('.todo-card').forEach(card => {
              card.draggable = true;

              card.addEventListener('dragstart', (e) => {
                draggedCard = card;
                card.classList.add('dragging');
              });

              card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                draggedCard = null;
              });

              card.addEventListener('dragover', (e) => {
                e.preventDefault();
                const container = document.getElementById('cards-container');
                const afterElement = getDragAfterElement(container, e.clientY);
                
                if (afterElement == null) {
                  container.appendChild(draggedCard);
                } else {
                  container.insertBefore(draggedCard, afterElement);
                }
              });
            });

            document.getElementById('cards-container')?.addEventListener('dragend', async () => {
              const container = document.getElementById('cards-container');
              const cardIds = Array.from(container.querySelectorAll('.todo-card'))
                .map(card => parseInt(card.dataset.cardId));

              // Send reorder request
              await fetch('/api/reorder-cards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  boardId: ${board.id},
                  cardIds: cardIds
                })
              });
            });

            function getDragAfterElement(container, y) {
              const draggableElements = [...container.querySelectorAll('.todo-card:not(.dragging)')];

              return draggableElements.reduce((closest, child) => {
                const box = child.getBoundingClientRect();
                const offset = y - box.top - box.height / 2;

                if (offset < 0 && offset > closest.offset) {
                  return { offset: offset, element: child };
                } else {
                  return closest;
                }
              }, { offset: Number.NEGATIVE_INFINITY }).element;
            }
          `}
          />
        </Layout>,
      )
    },

    async update({ params, formData }) {
      let boardId = parseInt(params.boardId, 10)
      let title = formData.get('title') as string
      let color = formData.get('color') as string

      let board = updateBoard(boardId, { title, color })

      if (!board) {
        return json({ error: 'Board not found' }, { status: 404 })
      }

      return redirect(routes.boards.show.href({ boardId: String(board.id) }))
    },

    async destroy({ params }) {
      let boardId = parseInt(params.boardId, 10)
      let success = deleteBoard(boardId)

      if (!success) {
        return json({ error: 'Board not found' }, { status: 404 })
      }

      return redirect(routes.home.href())
    },
  },
} satisfies RouteHandlers<typeof routes.boards>
