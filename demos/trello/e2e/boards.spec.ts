import { test, expect } from '@playwright/test'

test.describe('Trello Demo - Boards', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display the home page', async ({ page }) => {
    await expect(page).toHaveTitle(/Trello Demo/)
    await expect(page.locator('h1')).toContainText('Your Boards')
  })

  test('should show new board button', async ({ page }) => {
    const newBoardBtn = page.getByRole('button', { name: /New Board/i })
    await expect(newBoardBtn).toBeVisible()
  })

  test('should open new board modal when clicking new board button', async ({ page }) => {
    await page.getByRole('button', { name: /New Board/i }).click()
    
    const modal = page.locator('#new-board-modal')
    await expect(modal).toBeVisible()
    
    await expect(page.getByLabel('Board Title')).toBeVisible()
    await expect(page.getByLabel('Board Color')).toBeVisible()
  })

  test('should create a new board', async ({ page }) => {
    // Click new board button
    await page.getByRole('button', { name: /New Board/i }).click()
    
    // Fill in the form
    await page.getByLabel('Board Title').fill('My Test Board')
    await page.getByLabel('Board Color').selectOption('#8b5cf6')
    
    // Submit the form
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Should redirect to the board page
    await expect(page).toHaveURL(/\/boards\/\d+/)
    await expect(page.locator('h1')).toContainText('My Test Board')
  })

  test('should display empty state when no boards exist', async ({ page }) => {
    // Check if we see either boards or empty state
    const hasBoards = await page.locator('.board-card').count() > 0
    
    if (!hasBoards) {
      await expect(page.getByText(/No boards yet/i)).toBeVisible()
      await expect(page.getByText(/Create your first board/i)).toBeVisible()
    }
  })

  test('should list existing boards', async ({ page }) => {
    // Create a board first
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Test Board 1')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Go back to home
    await page.goto('/')
    
    // Should see the board
    await expect(page.locator('.board-card')).toHaveCount(1)
    await expect(page.getByText('Test Board 1')).toBeVisible()
  })

  test('should navigate to board when clicking on board card', async ({ page }) => {
    // Create a board
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Clickable Board')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Go back home
    await page.goto('/')
    
    // Click on the board
    await page.getByText('Clickable Board').click()
    
    // Should be on the board page
    await expect(page).toHaveURL(/\/boards\/\d+/)
    await expect(page.locator('h1')).toContainText('Clickable Board')
  })

  test('should edit a board', async ({ page }) => {
    // Create a board
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Original Title')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Click edit button
    await page.getByRole('button', { name: /Edit Board/i }).click()
    
    // Change the title
    await page.getByLabel('Board Title').fill('Updated Title')
    await page.getByRole('button', { name: /Save Changes/i }).click()
    
    // Should see updated title
    await expect(page.locator('h1')).toContainText('Updated Title')
  })

  test('should delete a board', async ({ page }) => {
    // Create a board
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Board to Delete')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Set up dialog handler before clicking delete
    page.on('dialog', dialog => dialog.accept())
    
    // Click delete button
    await page.getByRole('button', { name: /Delete Board/i }).click()
    
    // Should redirect to home
    await expect(page).toHaveURL('/')
  })

  test('should close modal when clicking cancel', async ({ page }) => {
    await page.getByRole('button', { name: /New Board/i }).click()
    
    const modal = page.locator('#new-board-modal')
    await expect(modal).toBeVisible()
    
    await page.getByRole('button', { name: /Cancel/i }).click()
    
    await expect(modal).not.toBeVisible()
  })
})
