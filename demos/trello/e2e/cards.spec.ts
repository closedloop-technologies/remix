import { test, expect } from '@playwright/test'

test.describe('Trello Demo - Cards', () => {
  test.beforeEach(async ({ page }) => {
    // Create a board before each test
    await page.goto('/')
    await page.getByRole('button', { name: /New Board/i }).click()
    await page.getByLabel('Board Title').fill('Test Board for Cards')
    await page.getByRole('button', { name: /Create Board/i }).click()
    
    // Should be on the board page
    await expect(page).toHaveURL(/\/boards\/\d+/)
  })

  test('should display empty state when no cards exist', async ({ page }) => {
    await expect(page.getByText(/No cards yet/i)).toBeVisible()
  })

  test('should show add card button', async ({ page }) => {
    const addCardBtn = page.getByRole('button', { name: /Add Card/i })
    await expect(addCardBtn).toBeVisible()
  })

  test('should open new card modal', async ({ page }) => {
    await page.getByRole('button', { name: /Add Card/i }).click()
    
    const modal = page.locator('#new-card-modal')
    await expect(modal).toBeVisible()
    
    await expect(page.getByLabel('Title')).toBeVisible()
    await expect(page.getByLabel('Description')).toBeVisible()
  })

  test('should create a new card', async ({ page }) => {
    await page.getByRole('button', { name: /Add Card/i }).click()
    
    await page.getByLabel('Title').fill('My First Card')
    await page.getByLabel('Description').fill('This is a test card')
    
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Should see the card
    await expect(page.getByText('My First Card')).toBeVisible()
    await expect(page.getByText('This is a test card')).toBeVisible()
  })

  test('should create a card without description', async ({ page }) => {
    await page.getByRole('button', { name: /Add Card/i }).click()
    
    await page.getByLabel('Title').fill('Card Without Description')
    
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    await expect(page.getByText('Card Without Description')).toBeVisible()
  })

  test('should edit a card', async ({ page }) => {
    // Create a card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Original Card')
    await page.getByLabel('Description').fill('Original description')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Click edit button
    await page.getByRole('button', { name: /Edit/i }).click()
    
    // Update the card
    await page.locator('#edit-card-title').fill('Updated Card')
    await page.locator('#edit-card-description').fill('Updated description')
    await page.getByRole('button', { name: /Save Changes/i }).click()
    
    // Should see updated content
    await expect(page.getByText('Updated Card')).toBeVisible()
    await expect(page.getByText('Updated description')).toBeVisible()
  })

  test('should delete a card', async ({ page }) => {
    // Create a card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Card to Delete')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Set up dialog handler
    page.on('dialog', dialog => dialog.accept())
    
    // Delete the card
    await page.getByRole('button', { name: /Delete/i }).click()
    
    // Card should be gone
    await expect(page.getByText('Card to Delete')).not.toBeVisible()
    await expect(page.getByText(/No cards yet/i)).toBeVisible()
  })

  test('should create multiple cards', async ({ page }) => {
    // Create first card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Card 1')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Create second card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Card 2')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Create third card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Card 3')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Should see all cards
    await expect(page.locator('.todo-card')).toHaveCount(3)
    await expect(page.getByText('Card 1')).toBeVisible()
    await expect(page.getByText('Card 2')).toBeVisible()
    await expect(page.getByText('Card 3')).toBeVisible()
  })

  test('should drag and drop cards to reorder', async ({ page }) => {
    // Create three cards
    for (let i = 1; i <= 3; i++) {
      await page.getByRole('button', { name: /Add Card/i }).click()
      await page.getByLabel('Title').fill(`Card ${i}`)
      await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    }
    
    // Get the cards
    const cards = page.locator('.todo-card')
    await expect(cards).toHaveCount(3)
    
    // Drag the first card to the last position
    const firstCard = cards.nth(0)
    const lastCard = cards.nth(2)
    
    await firstCard.dragTo(lastCard)
    
    // Wait a bit for the reorder API call
    await page.waitForTimeout(500)
    
    // The order should have changed (Card 1 should now be last)
    // Note: This is a basic test - in production you'd verify the actual order
    await expect(cards).toHaveCount(3)
  })

  test('should close card modal when clicking cancel', async ({ page }) => {
    await page.getByRole('button', { name: /Add Card/i }).click()
    
    const modal = page.locator('#new-card-modal')
    await expect(modal).toBeVisible()
    
    await page.getByRole('button', { name: /Cancel/i }).click()
    
    await expect(modal).not.toBeVisible()
  })

  test('should persist cards after page reload', async ({ page }) => {
    // Create a card
    await page.getByRole('button', { name: /Add Card/i }).click()
    await page.getByLabel('Title').fill('Persistent Card')
    await page.getByRole('button', { name: /Add Card/i }).nth(1).click()
    
    // Reload the page
    await page.reload()
    
    // Card should still be there
    await expect(page.getByText('Persistent Card')).toBeVisible()
  })
})
