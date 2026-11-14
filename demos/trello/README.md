# Trello Demo

A Trello-style todo board application built with Remix V3, featuring drag-and-drop card management, SQLite persistence, and beautiful Remix.run theming.

## Features

- 🎯 **Multiple Boards**: Create and manage multiple boards with custom colors
- 📝 **Cards**: Add, edit, and delete cards within boards
- 🎨 **Drag & Drop**: Reorder cards with native drag-and-drop
- 💾 **SQLite Backend**: Persistent storage with better-sqlite3
- 🎨 **Remix.run Theme**: Beautiful gradient design inspired by remix.run
- 🚀 **Server-First**: Progressive enhancement with server-rendered HTML

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 10

### Installation

From the monorepo root:

```bash
pnpm install
```

### Running the Demo

Start the server:

```bash
pnpm --filter trello-demo dev
```

In a separate terminal, build the browser assets:

```bash
pnpm --filter trello-demo dev:browser
```

Visit http://localhost:44200

## Usage

1. **Create a Board**: Click "New Board" and give it a name and color
2. **Add Cards**: Click "Add Card" within a board to create tasks
3. **Drag & Drop**: Click and drag cards to reorder them
4. **Edit**: Click "Edit" on any card or board to update it
5. **Delete**: Remove cards or entire boards when you're done

## Architecture

This demo follows the Remix V3 patterns:

- **Routes**: Type-safe routing with `@remix-run/fetch-router`
- **Models**: SQLite database access in `app/models/`
- **Handlers**: Server-side route handlers in `app/*.tsx`
- **Server-First UI**: HTML rendered on the server, enhanced with minimal JavaScript
- **Progressive Enhancement**: Works without JavaScript, enhanced with drag-and-drop

## Database Schema

### Boards
- `id`: Primary key
- `title`: Board name
- `color`: Hex color code
- `created_at`, `updated_at`: Timestamps

### Cards
- `id`: Primary key
- `board_id`: Foreign key to boards
- `title`: Card title
- `description`: Optional description
- `position`: Sort order
- `created_at`, `updated_at`: Timestamps

## Testing

### Unit Tests

Run unit tests:

```bash
pnpm --filter trello-demo test
```

### End-to-End Tests

Run Playwright E2E tests:

```bash
# Headless mode
pnpm --filter trello-demo test:e2e

# With UI
pnpm --filter trello-demo test:e2e:ui

# Headed mode (see browser)
pnpm --filter trello-demo test:e2e:headed
```

The E2E tests cover:
- **Board Management**: Creating, editing, deleting boards
- **Card Operations**: Adding, editing, deleting cards
- **Drag & Drop**: Reordering cards
- **Full Integration**: Complete user workflows
- **Data Persistence**: Verifying data survives page reloads

### Type Checking

```bash
pnpm --filter trello-demo typecheck
```

## Tech Stack

- **Remix V3**: Server-first web framework
- **TypeScript**: Type-safe code
- **SQLite**: Embedded database via better-sqlite3
- **Native Drag & Drop API**: No external libraries needed
- **Server-Side Rendering**: Fast initial page loads

## License

MIT
