import type { InferRouteHandler } from '@remix-run/fetch-router'
import { json } from '@remix-run/fetch-router'

import { routes } from '../routes.ts'
import { Layout } from './layout.tsx'
import { getAllBoards } from './models/boards.ts'
import { render } from './utils/render.ts'

export let home: InferRouteHandler<typeof routes.home> = () => {
  let boards = getAllBoards()

  return render(
      <Layout>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
          <h1 style="font-size: 2rem; font-weight: 700; color: white;">Your Boards</h1>
          <button
            class="btn"
            type="button"
            data-action="show-modal"
            data-target="new-board-modal"
          >
            + New Board
          </button>
        </div>

        {boards.length === 0 ? (
          <div class="card" style="text-align: center; padding: 3rem;">
            <h2 style="margin-bottom: 1rem; color: #6b7280;">No boards yet</h2>
            <p style="color: #9ca3af; margin-bottom: 1.5rem;">
              Create your first board to get started organizing your tasks
            </p>
            <button
              class="btn"
              type="button"
              data-action="show-modal"
              data-target="new-board-modal"
            >
              Create Your First Board
            </button>
          </div>
        ) : (
          <div class="boards-grid">
            {boards.map((board) => (
              <a href={routes.boards.show.href({ boardId: String(board.id) })} class="board-card" style={`--board-color: ${board.color}`}>
                <h3>{board.title}</h3>
                <p style="color: #6b7280; font-size: 0.875rem;">
                  Created {new Date(board.created_at * 1000).toLocaleDateString()}
                </p>
              </a>
            ))}
          </div>
        )}

        {/* New Board Modal */}
        <div id="new-board-modal" class="modal-overlay" style="display: none;">
          <div class="modal">
            <h2>Create New Board</h2>
            <form method="POST" action={routes.boards.create.href()}>
              <div class="form-group">
                <label for="title">Board Title</label>
                <input type="text" id="title" name="title" required placeholder="e.g., My Project" />
              </div>

              <div class="form-group">
                <label for="color">Board Color</label>
                <select id="color" name="color">
                  <option value="#3992ff">Blue</option>
                  <option value="#8b5cf6">Purple</option>
                  <option value="#e535ab">Pink</option>
                  <option value="#10b981">Green</option>
                  <option value="#f59e0b">Orange</option>
                  <option value="#ef4444">Red</option>
                </select>
              </div>

              <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 1.5rem;">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-action="hide-modal"
                  data-target="new-board-modal"
                >
                  Cancel
                </button>
                <button type="submit" class="btn">
                  Create Board
                </button>
              </div>
            </form>
          </div>
        </div>

        <script
          innerHTML={`
          // Modal handlers
          document.addEventListener('click', (e) => {
            const target = e.target;
            if (target.dataset.action === 'show-modal') {
              const modalId = target.dataset.target;
              document.getElementById(modalId).style.display = 'flex';
            } else if (target.dataset.action === 'hide-modal') {
              const modalId = target.dataset.target;
              document.getElementById(modalId).style.display = 'none';
            } else if (target.classList.contains('modal-overlay')) {
              target.style.display = 'none';
            }
          });
        `}
        />
      </Layout>,
    )
}
