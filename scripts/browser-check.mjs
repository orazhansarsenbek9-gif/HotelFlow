// Optional production-browser audit. Start npm run preview first.
import assert from 'node:assert/strict'
import { pbkdf2Sync } from 'node:crypto'
import { addDays, availabilityError } from '../src/features/booking/availability.js'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'

const require = createRequire(import.meta.url)
const base = process.env.HOTELFLOW_TEST_URL || 'http://localhost:4173'
const browserCandidates = [
  process.env.BROWSER_EXECUTABLE,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean)
const executablePath = browserCandidates.find(existsSync)
if (!executablePath) throw Error('Install Chrome or Edge and set BROWSER_EXECUTABLE to its executable path.')
const args = process.env.BROWSER_ARGS ? JSON.parse(process.env.BROWSER_ARGS) : []
const browser = await chromium.launch({ executablePath, args, headless: true })
const context = await browser.newContext({ viewport: { width: 360, height: 900 } })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
// Do not download map tiles in an automated test.
await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({
  contentType: 'image/png',
  body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+kv1sAAAAASUVORK5CYII=', 'base64'),
}))

const testUsername = 'browser-check'
const testPassword = 'BrowserFixture!42'
const testSalt = '00112233445566778899aabbccddeeff'
const testAccount = { username: testUsername, salt: testSalt, verifier: pbkdf2Sync(testPassword, Buffer.from(testSalt, 'hex'), 210000, 32, 'sha256').toString('hex') }
const seedAccount = () => page.evaluate(account => localStorage.setItem('hotelflow.accounts.v2', JSON.stringify([{ ...account, role: 'traveler' }, { ...account, username: 'browser-owner', role: 'owner' }])), testAccount)

try {
  await page.goto(base)
  await seedAccount()
  await page.evaluate(() => localStorage.setItem('hotelflow.favorites.v1', JSON.stringify({
    favoriteIds: ['almaty-hotel-01', 'astana-hotel-01'],
    compareIds: ['almaty-hotel-01', 'astana-hotel-01', 'aktau-hotel-01', 'turkistan-hotel-01'],
  })))
  const paths = ['/', '/stays', '/stays/almaty-hotel-01', '/map', '/map?city=almaty', '/favorites', '/compare', '/login', '/register', '/profile', '/admin', '/booking/almaty-hotel-01', '/notfound']
  let a11yChecks = 0
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of paths) {
      if (path === '/login' || path === '/register' || path === '/profile' || path === '/admin' || path.startsWith('/booking/')) {
        await page.evaluate(path => {
          if (path === '/admin') localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-owner', role: 'owner' }))
          else if (path !== '/login' && path !== '/register') localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-check', role: 'traveler' }))
          else localStorage.removeItem('hotelflow.session.v2')
        }, path)
      }
      await page.goto(base + path)
      await page.locator('h1').waitFor()
      if (path.startsWith('/booking/')) await page.locator('.booking-form').waitFor()
      if (path === '/admin') await page.locator('.admin-listing').first().waitFor()
      if (path === '/login' || path === '/register' || path === '/profile' || path === '/admin' || path.startsWith('/booking/')) assert.equal(new URL(page.url()).pathname, path)
      if (path.startsWith('/map')) await page.locator('.hotel-map-marker').first().waitFor()
      else if (path === '/stays' || path === '/favorites') await page.locator('.listing-card').first().waitFor()
      else if (path === '/compare') await page.locator('.compare-table').waitFor()
      else if (path.startsWith('/stays/')) await page.locator('.detail-photo').waitFor()
      const result = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth, title: document.querySelector('h1')?.textContent }))
      assert.ok(result.title, path + ': missing heading')
      assert.ok(result.width <= result.viewport, width + ' ' + path + ': horizontal overflow')
      if (width === 360 || (width === 1280 && path === '/')) {
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
        const violations = await page.evaluate(async () => (await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(item => item.id))
        assert.deepEqual(violations, [], width + ' ' + path + ': accessibility violations')
        a11yChecks++
      }
      console.log('PASS viewport', width, path)
    }
  }
  console.log('PASS:', a11yChecks, 'axe-core scans')

  await page.setViewportSize({ width: 360, height: 800 })
  await page.evaluate(() => localStorage.clear())
  await seedAccount()
  await page.goto('about:blank')
  await page.goto(base)
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content')
  await page.getByRole('link', { name: 'Каталогқа өту' }).click()
  await page.locator('.listing-card').first().waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content')
  await page.getByRole('searchbox').fill('Алматы')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'catalog-query')
  await page.getByRole('searchbox').fill('')
  const first = page.locator('.listing-card').first()
  await first.getByRole('button', { name: 'Таңдаулыларға қосу' }).click()
  await first.getByRole('button', { name: 'Салыстыруға қосу' }).click()
  await page.locator('.listing-card').nth(1).getByRole('button', { name: 'Салыстыруға қосу' }).click()
  await page.locator('.header-inner nav').getByRole('link', { name: 'Салыстыру' }).click()
  await page.locator('.compare-table').waitFor()
  assert.equal(await page.locator('.compare-table th[scope=col]').count(), 3)
  await page.reload()
  await page.locator('.compare-table').waitFor()
  assert.equal(await page.locator('.compare-table th[scope=col]').count(), 3)
  await page.locator('.header-inner nav').getByRole('link', { name: 'Таңдаулылар' }).click()
  await page.locator('.listing-card').waitFor()
  assert.equal(await page.locator('.listing-card').count(), 1)
  await page.locator('.header-inner nav').getByRole('link', { name: 'Карта' }).click()
  await page.locator('.map-city-almaty').click()
  await page.waitForFunction(() => document.querySelectorAll('.map-stay-marker').length === 30)
  await page.getByLabel('Тұратын орын түрі').selectOption('hotel')
  await page.waitForFunction(() => document.querySelectorAll('.map-stay-marker').length === 10)
  await page.locator('.map-sidebar button').first().click()
  await page.locator('.map-preview').getByRole('link', { name: 'Толығырақ' }).click()
  await page.locator('.detail-photo').waitFor()
  assert.match(page.url(), /stays\/almaty-hotel-01/)
  await page.getByRole('link', { name: 'Картадан көру' }).click()
  await page.locator('.map-stay-marker.is-selected').waitFor()
  await page.getByLabel('Сайт тілі').selectOption('en')
  await page.getByRole('heading', { name: 'Map', exact: true }).waitFor()
  await page.reload()
  await page.getByRole('heading', { name: 'Map', exact: true }).waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  await page.getByRole('button', { name: 'Dark mode' }).click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.goto(base + '/profile?view=saved')
  await page.getByRole('heading', { name: 'Sign in to HotelFlow' }).waitFor()
  await page.getByLabel('Username').fill(testUsername)
  await page.getByLabel('Password', { exact: true }).fill(testPassword)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByRole('heading', { name: 'Profile' }).waitFor()
  assert.equal(new URL(page.url()).search, '?view=saved')
  await page.reload()
  await page.getByRole('button', { name: 'Sign out' }).waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.getByRole('button', { name: 'Sign out' }).click()
  assert.equal(await page.evaluate(() => localStorage.getItem('hotelflow.session.v2')), null)
  await page.goto(base + '/booking/almaty-hotel-01')
  await page.getByRole('heading', { name: 'Sign in to HotelFlow' }).waitFor()
  await page.getByLabel('Username').fill(testUsername)
  await page.getByLabel('Password', { exact: true }).fill(testPassword)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByRole('form', { name: 'Booking details' }).waitFor()
  assert.equal(await page.getByRole('button', { name: 'Confirm booking' }).isDisabled(), true)
  await page.getByLabel('Sample name').focus()
  await page.keyboard.press('Tab')
  assert.equal(await page.getByLabel('Sample name').getAttribute('aria-invalid'), 'true')
  await page.getByRole('button', { name: 'Fill sample' }).click()
  const today = await page.evaluate(() => {
    const date = new Date()
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
  })
  const calendar = page.getByRole('region', { name: 'Availability calendar' })
  await calendar.getByRole('button', { name: 'Next month' }).click()
  const arrival = await calendar.locator('button[data-date][data-blocked="false"]').first().getAttribute('data-date')
  const departure = addDays(arrival, 1)
  assert.equal(availabilityError('almaty-hotel-01', arrival, departure, today), null)
  await calendar.locator(`button[data-date="${arrival}"]`).click()
  await calendar.locator(`button[data-date="${departure}"]`).click()
  assert.equal(await page.getByLabel('Check-in date').inputValue(), arrival)
  assert.equal(await page.getByLabel('Check-out date').inputValue(), departure)
  assert.notEqual(await page.getByTestId('booking-total').innerText(), '—')
  await page.getByRole('checkbox').check()
  assert.equal(await page.getByRole('button', { name: 'Confirm booking' }).isEnabled(), true)
  await page.getByRole('button', { name: 'Confirm booking' }).click()
  await page.getByText('Request saved', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  assert.equal(await page.getByLabel('Sample name').inputValue(), '')
  await page.goto(base + '/profile')
  await page.getByText('Active', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Cancel booking', exact: true }).click()
  await page.getByRole('button', { name: 'Yes, cancel' }).click()
  await page.getByText('Cancelled', { exact: true }).waitFor()
  await page.goto(base + '/admin')
  await page.getByRole('heading', { name: 'Access restricted' }).waitFor()
  await page.evaluate(() => localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-owner', role: 'owner' })))
  await page.reload()
  await page.getByRole('heading', { name: 'Admin panel' }).waitFor()
  await page.locator('.admin-listing').first().waitFor()
  await page.getByLabel('City', { exact: true }).selectOption('almaty')
  await page.getByLabel('Property type').selectOption('hotel')
  await page.getByText('Results: 10', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Booking history' }).click()
  await page.locator('.admin-booking .history-badge.cancelled').waitFor()
  await page.getByRole('button', { name: 'Properties', exact: true }).click()
  await page.getByRole('button', { name: 'Add property' }).click()
  const editor = page.getByRole('form', { name: 'Add property' })
  await editor.getByLabel('Name (KK)').fill('Сынақ үйі')
  await editor.getByLabel('Name (EN)').fill('Browser test stay')
  await editor.getByLabel('Description (KK)').fill('Сынақ сипаттамасы')
  await editor.getByLabel('Nightly price').fill('35000')
  await editor.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByText('Property saved.', { exact: true }).waitFor()
  await page.getByLabel('Find property').fill('Browser test stay')
  const created = page.locator('.admin-listing').first()
  await created.getByRole('link', { name: 'Browser test stay' }).waitFor()
  const createdPath = await created.getByRole('link').getAttribute('href')
  await created.getByRole('button', { name: 'Edit', exact: true }).click()
  const editing = page.getByRole('form', { name: 'Edit' })
  await editing.getByLabel('Nightly price').fill('45000')
  await editing.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByLabel('Find property').fill('Browser test stay')
  await page.locator('.admin-listing').first().getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Yes, delete' }).click()
  await page.getByText('Property removed.', { exact: true }).waitFor()
  await page.goto(base + createdPath)
  await page.getByRole('heading', { name: 'Stay not found' }).waitFor()
  await page.evaluate(() => localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-check', role: 'traveler' })))
  await page.goto(base + '/stays/almaty-hotel-01')
  const review = page.getByRole('form', { name: 'Write a review' })
  await review.getByRole('radio', { name: '5 out of 5 stars' }).check()
  await review.getByLabel('Review text').fill('Comfortable local test stay.')
  await review.getByRole('button', { name: 'Post review' }).click()
  await page.getByText('Review saved.', { exact: true }).waitFor()
  await page.reload()
  await page.getByText('Reviews: 1', { exact: true }).waitFor()
  assert.equal(await page.getByLabel('Review text').inputValue(), 'Comfortable local test stay.')
  await page.getByRole('button', { name: 'Delete review', exact: true }).click()
  await page.getByRole('button', { name: 'Yes, delete review' }).click()
  await page.getByText('Review deleted.', { exact: true }).waitFor()
  await page.getByLabel('Website language').selectOption('kk')
  await page.evaluate(() => localStorage.setItem('hotelflow.favorites.v1', JSON.stringify({
    favoriteIds: ['almaty-hotel-01', 'astana-hotel-01'],
    compareIds: ['almaty-hotel-01', 'astana-hotel-01', 'aktau-hotel-01', 'turkistan-hotel-01'],
  })))
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of paths) {
      if (path === '/login' || path === '/register' || path === '/profile' || path === '/admin' || path.startsWith('/booking/')) {
        await page.evaluate(path => {
          if (path === '/admin') localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-owner', role: 'owner' }))
          else if (path !== '/login' && path !== '/register') localStorage.setItem('hotelflow.session.v2', JSON.stringify({ id: 'browser-check', role: 'traveler' }))
          else localStorage.removeItem('hotelflow.session.v2')
        }, path)
      }
      await page.goto(base + path)
      await page.locator('h1').waitFor()
      if (path.startsWith('/booking/')) await page.locator('.booking-form').waitFor()
      if (path === '/admin') await page.locator('.admin-listing').first().waitFor()
      if (path === '/login' || path === '/register' || path === '/profile' || path === '/admin' || path.startsWith('/booking/')) assert.equal(new URL(page.url()).pathname, path)
      if (path.startsWith('/map')) await page.locator('.hotel-map-marker').first().waitFor()
      else if (path === '/stays' || path === '/favorites') await page.locator('.listing-card').first().waitFor()
      else if (path === '/compare') await page.locator('.compare-table').waitFor()
      else if (path.startsWith('/stays/')) await page.locator('.detail-photo').waitFor()
      await page.locator('h1').waitFor()
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Dark overflow: ' + width + ' ' + path)
      if (width === 360 || (width === 1280 && path === '/')) {
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
        const violations = await page.evaluate(async () => (await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) })))
        assert.deepEqual(violations, [], 'Dark accessibility: ' + width + ' ' + path)
      }
      console.log('PASS dark viewport', width, path)
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS: theme persistence, demo login and logout')
  console.log('PASS: keyboard, favorites, comparison, persistence, map, deep links, localization; no browser errors')
} finally {
  await browser.close()
}
