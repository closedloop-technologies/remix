# End-to-End Testing Guide

This document describes the Playwright end-to-end tests for the Trello Demo application.

## Test Structure

The E2E tests are organized into three main test suites:

### 1. Board Tests (`e2e/boards.spec.ts`)

Tests for board management functionality:

- **Display Tests**
  - Home page rendering
  - New board button visibility
  - Empty state when no boards exist
  
- **CRUD Operations**
  - Creating a new board with title and color
  - Listing existing boards
  - Navigating to a board
  - Editing board details
  - Deleting a board
  
- **UI Interactions**
  - Opening/closing the new board modal
  - Form validation
  - Modal cancel functionality

### 2. Card Tests (`e2e/cards.spec.ts`)

Tests for card management within boards:

- **Display Tests**
  - Empty state when no cards exist
  - Add card button visibility
  
- **CRUD Operations**
  - Creating cards with title and description
  - Creating cards without description
  - Editing card content
  - Deleting cards
  - Creating multiple cards
  
- **Advanced Features**
  - Drag and drop reordering
  - Data persistence after page reload
  
- **UI Interactions**
  - Opening/closing card modals
  - Form interactions

### 3. Integration Tests (`e2e/integration.spec.ts`)

Full workflow tests that combine multiple features:

- **Complete Workflow**
  - Create board → Add cards → Edit → Delete
  - Multi-step user journeys
  
- **Navigation Flow**
  - Moving between home and board pages
  - Using back buttons and links
  
- **Data Persistence**
  - Verifying data survives across sessions
  - Testing with new browser contexts
  
- **Scale Testing**
  - Multiple boards with multiple cards
  - Verifying isolation between boards

## Running the Tests

### Prerequisites

1. Ensure the server can start on port 44200
2. Install dependencies: `pnpm install`
3. Install Playwright browsers: `pnpm --filter trello-demo playwright install`

### Commands

```bash
# Run all tests in headless mode
pnpm --filter trello-demo test:e2e

# Run with Playwright UI (interactive)
pnpm --filter trello-demo test:e2e:ui

# Run in headed mode (see the browser)
pnpm --filter trello-demo test:e2e:headed

# Run specific test file
pnpm --filter trello-demo playwright test e2e/boards.spec.ts

# Run tests matching a pattern
pnpm --filter trello-demo playwright test --grep "create"

# Debug mode
pnpm --filter trello-demo playwright test --debug
```

## Test Configuration

The tests are configured in `playwright.config.ts`:

- **Base URL**: http://localhost:44200
- **Browser**: Chromium (can be extended to Firefox/WebKit)
- **Workers**: 1 (sequential execution to avoid database conflicts)
- **Retries**: 2 in CI, 0 locally
- **Web Server**: Automatically starts the dev server before tests

## Test Patterns

### Page Object Pattern

Tests use direct Playwright selectors for simplicity. For larger applications, consider implementing the Page Object pattern.

### Data Isolation

Each test creates its own data to avoid dependencies. Tests do not clean up after themselves (database is ephemeral).

### Waiting Strategies

- Use `await expect()` for assertions (built-in retries)
- Use `page.waitForTimeout()` sparingly, only for API calls
- Prefer `waitForURL()` and element visibility checks

### Dialog Handling

```typescript
page.on('dialog', dialog => dialog.accept())
```

Set up dialog handlers before triggering actions that show dialogs.

## Common Issues

### Port Already in Use

If port 44200 is busy:
```bash
# Kill existing process
pkill -f "tsx watch server.ts"

# Or change port in server.ts and playwright.config.ts
```

### Database Locked

If you see "database is locked" errors:
- Ensure `workers: 1` in playwright.config.ts
- Check no other processes are accessing trello.db

### Flaky Tests

If tests are flaky:
- Increase timeouts in playwright.config.ts
- Add explicit waits for async operations
- Check for race conditions in drag-and-drop tests

## CI/CD Integration

To run tests in CI:

```yaml
- name: Install dependencies
  run: pnpm install

- name: Install Playwright browsers
  run: pnpm --filter trello-demo playwright install --with-deps

- name: Run E2E tests
  run: pnpm --filter trello-demo test:e2e

- name: Upload test results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: demos/trello/playwright-report/
```

## Extending the Tests

### Adding New Test Cases

1. Create a new test file in `e2e/` directory
2. Import `test` and `expect` from `@playwright/test`
3. Use descriptive test names
4. Follow the existing patterns for consistency

### Testing New Features

When adding new features:
1. Write E2E tests first (TDD approach)
2. Cover happy path and edge cases
3. Test error states and validation
4. Verify data persistence

## Best Practices

1. **Independent Tests**: Each test should be runnable in isolation
2. **Clear Names**: Use descriptive test names that explain what is being tested
3. **Arrange-Act-Assert**: Structure tests clearly
4. **Avoid Hardcoded Waits**: Use Playwright's built-in waiting mechanisms
5. **Test User Flows**: Focus on real user scenarios, not implementation details
6. **Keep Tests Fast**: Aim for tests that run in seconds, not minutes

## Debugging

### Visual Debugging

```bash
# Open Playwright Inspector
pnpm --filter trello-demo playwright test --debug

# Generate trace
pnpm --filter trello-demo playwright test --trace on
```

### Screenshots and Videos

Configure in `playwright.config.ts`:

```typescript
use: {
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
}
```

### Console Logs

```typescript
page.on('console', msg => console.log(msg.text()))
```

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging Guide](https://playwright.dev/docs/debug)
