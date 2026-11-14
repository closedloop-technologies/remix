import { test, expect } from '@playwright/test'

test.describe('Trello Demo - Full Integration', () => {
  test('complete workflow: create board, add cards, edit, delete', async ({ page }) => {
    // 1. Start at home page
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Your Boards')
    
    // 2. Create a new board
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Project Alpha')
    await page.getByLabel('Board Color').selectOption('#10b981')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // 3. Verify we're on the board page
    await expect(page).toHaveURL(/\/boards\/\d+/)
    await expect(page.locator('h1')).toContainText('Project Alpha')
    
    // 4. Add first card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Design mockups')
    await page.getByLabel('Description').fill('Create initial design mockups for the landing page')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    await expect(page.getByText('Design mockups')).toBeVisible()
    
    // 5. Add second card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Implement backend API')
    await page.getByLabel('Description').fill('Set up REST API endpoints')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    await expect(page.getByText('Implement backend API')).toBeVisible()
    
    // 6. Add third card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Write tests')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    await expect(page.getByText('Write tests')).toBeVisible()
    
    // 7. Verify all cards are present
    await expect(page.locator('.todo-card')).toHaveCount(3)
    
    // 8. Edit the first card
    await page.getByRole('button', { name: /Edit/i }).first().click()
    await page.locator('#edit-card-title').fill('Design mockups - UPDATED')
    await page.getByRole('button', { name: /Save Changes/i }).click()
    
    await expect(page.getByText('Design mockups - UPDATED')).toBeVisible()
    
    // 9. Delete the second card
    page.on('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: /Delete/i }).first().click()
    
    // Should have 2 cards now
    await expect(page.locator('.todo-card')).toHaveCount(2)
    
    // 10. Go back to home
    await page.getByText('Back to Boards').click()
    await expect(page).toHaveURL('/')
    
    // 11. Verify board is listed
    await expect(page.getByText('Project Alpha')).toBeVisible()
    
    // 12. Create another board
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Project Beta')
    await page.getByLabel('Board Color').selectOption('#ef4444')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // 13. Go back home and verify both boards
    await page.goto('/')
    await expect(page.locator('.board-card')).toHaveCount(2)
    await expect(page.getByText('Project Alpha')).toBeVisible()
    await expect(page.getByText('Project Beta')).toBeVisible()
    
    // 14. Delete Project Beta
    await page.getByText('Project Beta').click()
    page.on('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: /Delete Board/i }).click()
    
    // Should be back at home with only one board
    await expect(page).toHaveURL('/')
    await expect(page.locator('.board-card')).toHaveCount(1)
    await expect(page.getByText('Project Alpha')).toBeVisible()
    await expect(page.getByText('Project Beta')).not.toBeVisible()
  })

  test('navigation flow between pages', async ({ page }) => {
    // Create a board
    await page.goto('/')
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Navigation Test')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // We're on the board page
    await expect(page).toHaveURL(/\/boards\/\d+/)
    
    // Click back to boards
    await page.getByText('Back to Boards').click()
    await expect(page).toHaveURL('/')
    
    // Click on the board again
    await page.getByText('Navigation Test').click()
    await expect(page).toHaveURL(/\/boards\/\d+/)
    
    // Click the logo to go home
    await page.getByText('✨ Trello Demo').click()
    await expect(page).toHaveURL('/')
  })

  test('data persistence across sessions', async ({ page, context }) => {
    // Create a board with cards
    await page.goto('/')
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Persistent Board')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Persistent Card')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Close the page and open a new one (simulating a new session)
    await page.close()
    const newPage = await context.newPage()
    
    // Navigate to home
    await newPage.goto('/')
    
    // Board should still be there
    await expect(newPage.getByText('Persistent Board')).toBeVisible()
    
    // Click on it
    await newPage.getByText('Persistent Board').click()
    
    // Card should still be there
    await expect(newPage.getByText('Persistent Card')).toBeVisible()
  })

  test('multiple boards with multiple cards', async ({ page }) => {
    await page.goto('/')
    
    // Create 3 boards
    for (let i = 1; i <= 3; i++) {
      await page.getByRole('button', { name: /New Board/i }).click()
      await page.getByLabel('Board Title').fill(`Board ${i}`)
      await page.getByRole('button', { name: /Create Board/i }).click()
      
      // Add 2 cards to each board
      for (let j = 1; j <= 2; j++) {
        await page.getByRole('button', { name: /Add Card/i }).click()
        await page.getByLabel('Title').fill(`Board ${i} - Card ${j}`)
        await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
      }
      
      // Go back home
      await page.goto('/')
    }
    
    // Verify all boards are listed
    await expect(page.locator('.board-card')).toHaveCount(3)
    
    // Check each board has its cards
    for (let i = 1; i <= 3; i++) {
      await page.getByText(`Board ${i}`).click()
      await expect(page.locator('.todo-card')).toHaveCount(2)
      await expect(page.getByText(`Board ${i} - Card 1`)).toBeVisible()
      await expect(page.getByText(`Board ${i} - Card 2`)).toBeVisible()
      await page.goto('/')
    }
  })
})
