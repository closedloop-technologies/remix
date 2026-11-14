import type { Remix } from '@remix-run/dom'

import { routes } from '../routes.ts'

export function Document({
  title = 'Trello Demo',
  children,
}: {
  title?: string
  children?: Remix.RemixNode
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title}</title>
        <script type="module" async src={routes.assets.href({ path: 'entry.js' })} />
        <style
          innerHTML={`
          /* CSS Reset */
          *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
          button, input, select, textarea { font: inherit; color: inherit; line-height: inherit; }
          button { background: none; border: none; cursor: pointer; }
          img { display: block; max-width: 100%; }
          a { color: inherit; text-decoration: none; }
          
          /* Remix.run Theme Colors */
          :root {
            --remix-blue: #3992ff;
            --remix-pink: #e535ab;
            --remix-purple: #8b5cf6;
            --remix-dark: #121212;
            --remix-darker: #0a0a0a;
            --remix-light: #f8f9fa;
            --remix-gray: #6b7280;
            --remix-border: #e5e7eb;
          }
          
          /* Base Styles */
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6; 
            color: #1f2937; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          
          .container { 
            max-width: 1400px; 
            margin: 0 auto; 
            padding: 0 20px; 
          }
          
          /* Header */
          header { 
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            color: var(--remix-dark); 
            padding: 1rem 0; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            position: sticky;
            top: 0;
            z-index: 100;
          }
          
          header .container { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
          }
          
          header h1 { 
            font-size: 1.75rem; 
            font-weight: 700;
            background: linear-gradient(135deg, var(--remix-blue) 0%, var(--remix-pink) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          header h1 a { 
            color: inherit; 
          }
          
          nav a { 
            color: var(--remix-dark); 
            margin-left: 1.5rem; 
            padding: 0.5rem 1rem; 
            border-radius: 8px; 
            transition: all 0.2s;
            font-weight: 500;
          }
          
          nav a:hover { 
            background: var(--remix-light);
            color: var(--remix-blue);
          }
          
          /* Main Content */
          main { 
            padding: 2rem 0; 
            min-height: calc(100vh - 140px); 
          }
          
          /* Cards */
          .card { 
            background: white; 
            border-radius: 12px; 
            padding: 1.5rem; 
            margin-bottom: 1.5rem; 
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: transform 0.2s, box-shadow 0.2s;
          }
          
          .card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 12px rgba(0,0,0,0.15);
          }
          
          /* Buttons */
          .btn { 
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0.625rem 1.25rem; 
            background: var(--remix-blue);
            color: white; 
            border-radius: 8px; 
            border: none; 
            cursor: pointer; 
            font-size: 0.95rem;
            font-weight: 600;
            transition: all 0.2s;
            box-shadow: 0 2px 4px rgba(57, 146, 255, 0.3);
          }
          
          .btn:hover { 
            background: #2563eb;
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(57, 146, 255, 0.4);
          }
          
          .btn:active {
            transform: translateY(0);
          }
          
          .btn-secondary { 
            background: var(--remix-gray);
            box-shadow: 0 2px 4px rgba(107, 114, 128, 0.3);
          }
          
          .btn-secondary:hover { 
            background: #4b5563;
          }
          
          .btn-danger { 
            background: #ef4444;
            box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
          }
          
          .btn-danger:hover { 
            background: #dc2626;
          }
          
          .btn-small {
            padding: 0.375rem 0.75rem;
            font-size: 0.875rem;
          }
          
          /* Forms */
          .form-group { 
            margin-bottom: 1rem; 
          }
          
          .form-group label { 
            display: block; 
            margin-bottom: 0.5rem; 
            font-weight: 600;
            color: var(--remix-dark);
          }
          
          .form-group input, 
          .form-group textarea, 
          .form-group select { 
            width: 100%; 
            padding: 0.625rem; 
            border: 2px solid var(--remix-border); 
            border-radius: 8px; 
            font-size: 1rem;
            transition: border-color 0.2s;
          }
          
          .form-group input:focus,
          .form-group textarea:focus,
          .form-group select:focus {
            outline: none;
            border-color: var(--remix-blue);
          }
          
          .form-group textarea { 
            min-height: 100px; 
            resize: vertical; 
          }
          
          /* Alerts */
          .alert { 
            padding: 1rem; 
            border-radius: 8px; 
            margin-bottom: 1rem;
            font-weight: 500;
          }
          
          .alert-success { 
            background: #d1fae5; 
            border: 2px solid #6ee7b7; 
            color: #065f46; 
          }
          
          .alert-error { 
            background: #fee2e2; 
            border: 2px solid #fca5a5; 
            color: #991b1b; 
          }
          
          /* Board Grid */
          .boards-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1.5rem;
            margin-top: 2rem;
          }
          
          .board-card {
            background: white;
            border-radius: 12px;
            padding: 1.5rem;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            transition: all 0.2s;
            cursor: pointer;
            border-left: 4px solid var(--board-color, var(--remix-blue));
          }
          
          .board-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 16px rgba(0,0,0,0.15);
          }
          
          .board-card h3 {
            font-size: 1.25rem;
            margin-bottom: 0.5rem;
            color: var(--remix-dark);
          }
          
          /* Card List */
          .cards-container {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            margin-top: 1.5rem;
          }
          
          .todo-card {
            background: white;
            border-radius: 8px;
            padding: 1rem;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            cursor: move;
            transition: all 0.2s;
            border-left: 3px solid var(--remix-blue);
          }
          
          .todo-card:hover {
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
          }
          
          .todo-card.dragging {
            opacity: 0.5;
            transform: rotate(2deg);
          }
          
          .todo-card h4 {
            font-size: 1rem;
            margin-bottom: 0.5rem;
            color: var(--remix-dark);
          }
          
          .todo-card p {
            font-size: 0.875rem;
            color: var(--remix-gray);
            margin-bottom: 0.75rem;
          }
          
          .card-actions {
            display: flex;
            gap: 0.5rem;
            margin-top: 0.75rem;
          }
          
          /* Modal */
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
          }
          
          .modal {
            background: white;
            border-radius: 12px;
            padding: 2rem;
            max-width: 500px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 25px rgba(0,0,0,0.3);
          }
          
          .modal h2 {
            margin-bottom: 1.5rem;
            color: var(--remix-dark);
          }
          
          /* Footer */
          footer { 
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            color: var(--remix-dark); 
            padding: 1.5rem 0; 
            margin-top: 4rem;
            text-align: center;
          }
          
          /* Utilities */
          .flex { display: flex; }
          .items-center { align-items: center; }
          .justify-between { justify-content: space-between; }
          .gap-1 { gap: 0.5rem; }
          .gap-2 { gap: 1rem; }
          .mt-2 { margin-top: 1rem; }
          .mb-2 { margin-bottom: 1rem; }
        `}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

export function Layout({ children }: { children?: Remix.RemixNode }) {
  return (
    <Document>
      <header>
        <div class="container">
          <h1>
            <a href={routes.home.href()}>✨ Trello Demo</a>
          </h1>
          <nav>
            <a href={routes.home.href()}>Boards</a>
          </nav>
        </div>
      </header>
      <main>
        <div className="container">{children}</div>
      </main>
      <footer>
        <div className="container">
          <p>Built with Remix V3 • Drag and drop your way to productivity</p>
        </div>
      </footer>
    </Document>
  )
}
