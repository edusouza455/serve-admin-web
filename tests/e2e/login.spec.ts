import { expect, test } from '@playwright/test'

test.describe('ADM-001 Login e guarda de sessão', () => {
  test('redireciona rota protegida para /login quando não autenticado', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Entrar no painel' })).toBeVisible()
  })

  test('exibe erro quando credenciais são inválidas (401) e bloqueia usuário não-admin', async ({ page }) => {
    await page.route('**/auth/login', async (route) => {
      const body = route.request().postDataJSON() as { email: string }
      if (body.email === 'cliente@servestar.com.br') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            accessToken: 'tok-cli',
            tokenType: 'Bearer',
            expiresAt: new Date(Date.now() + 3600_000).toISOString(),
            user: { id: '2', name: 'Cliente', email: 'cliente@servestar.com.br', admin: false }
          })
        })
        return
      }
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          timestamp: '2026-12-31T12:00:00Z',
          status: 401,
          error: 'Unauthorized',
          code: 'INVALID_CREDENTIALS',
          message: 'E-mail ou senha inválidos.',
          path: '/api/v1/auth/login',
          traceId: 'login-401'
        })
      })
    })

    await page.goto('/login')
    await page.getByPlaceholder('admin@servestar.com.br').fill('errado@servestar.com.br')
    await page.getByPlaceholder('••••••••').fill('123456')
    await page.getByTestId('login-submit').click()

    await expect(page.getByTestId('login-error')).toContainText('E-mail ou senha inválidos.')

    await page.getByPlaceholder('admin@servestar.com.br').fill('cliente@servestar.com.br')
    await page.getByTestId('login-submit').click()

    await expect(page.getByTestId('login-error')).toContainText('Esta conta não tem permissão de administrador.')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('faz login de admin, carrega dashboard, mantém sessão no reload e faz logout', async ({ page }) => {
    await page.route('**/auth/login', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'tok-admin',
          tokenType: 'Bearer',
          expiresAt: '2030-01-01T00:00:00Z',
          user: { id: '1', name: 'Edu Admin', email: 'edu@servestar.com.br', admin: true }
        })
      })
    })

    await page.route('**/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: '1', name: 'Edu Admin', email: 'edu@servestar.com.br', admin: true })
      })
    })

    await page.route('**/admin/categories', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    })
    await page.route('**/admin/users*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: [], page: 0, size: 1, totalElements: 12, totalPages: 12 })
      })
    })
    await page.route('**/admin/audit-log*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content: [], page: 0, size: 5, totalElements: 0, totalPages: 0 })
      })
    })
    await page.route('**/admin/macro-categories', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    })

    await page.goto('/login')
    await page.getByPlaceholder('admin@servestar.com.br').fill('edu@servestar.com.br')
    await page.getByPlaceholder('••••••••').fill('senha-segura')
    await page.getByTestId('login-submit').click()

    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('Bem-vindo, Edu Admin.')).toBeVisible()
    await expect(page.getByText('12')).toBeVisible()

    await page.reload()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByText('Bem-vindo, Edu Admin.')).toBeVisible()

    await page.getByTestId('logout-button').click()
    await expect(page).toHaveURL(/\/login$/)
  })
})
