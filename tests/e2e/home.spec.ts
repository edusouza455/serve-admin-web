import { expect, test } from '@playwright/test'

test.describe('ADM-000 tela inicial (Macrocategorias)', () => {
  test('exibe estados de carregando e sucesso', async ({ page }) => {
    await page.route('**/admin/macro-categories', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 250))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { code: 'EVENTOS', displayName: 'Eventos' },
          { code: 'CASA', displayName: 'Casa' }
        ])
      })
    })

    await page.goto('/')
    await expect(page.getByTestId('macro-loading')).toBeVisible()
    await expect(page.getByTestId('macro-list')).toBeVisible()
    await expect(page.getByTestId('macro-list')).toContainText('Eventos')
    await expect(page.getByTestId('macro-list')).toContainText('Casa')
  })

  test('exibe estado vazio quando API retorna lista vazia', async ({ page }) => {
    await page.route('**/admin/macro-categories', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '[]'
      })
    })

    await page.goto('/')
    await expect(page.getByTestId('macro-empty')).toBeVisible()
    await expect(page.getByTestId('macro-empty')).toContainText('Nenhuma macrocategoria encontrada.')
  })

  test('exibe estado de erro e permite tentar novamente', async ({ page }) => {
    let shouldFail = true
    await page.route('**/admin/macro-categories', async (route) => {
      if (shouldFail) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            timestamp: '2026-12-31T12:00:00Z',
            status: 500,
            error: 'Internal Server Error',
            code: 'INTERNAL_ERROR',
            message: 'Serviço indisponível no momento.',
            path: '/api/v1/admin/macro-categories',
            traceId: 'abc123'
          })
        })
        return
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ code: 'LIMPEZA', displayName: 'Limpeza' }])
      })
    })

    await page.goto('/')
    await expect(page.getByTestId('macro-error')).toBeVisible()
    await expect(page.getByTestId('macro-error')).toContainText('Serviço indisponível no momento.')

    shouldFail = false
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await expect(page.getByTestId('macro-list')).toBeVisible()
    await expect(page.getByTestId('macro-list')).toContainText('Limpeza')
  })
})
