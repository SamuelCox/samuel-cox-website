import { chromium } from '@playwright/test'
import { launch } from 'chrome-launcher'
import lighthouse from 'lighthouse'
import { preview } from 'vite'

const host = '127.0.0.1'
const port = 4180
const server = await preview({ preview: { host, port, strictPort: true } })

const budgets = [
  { audit: 'largest-contentful-paint', label: 'LCP', limit: 2500, unit: 'ms' },
  { audit: 'cumulative-layout-shift', label: 'CLS', limit: 0.1, unit: '' },
  { audit: 'total-blocking-time', label: 'TBT', limit: 200, unit: 'ms' },
]

try {
  const chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ['--headless', '--no-sandbox'],
  })
  try {
    for (const path of ['/', '/about/', '/blog/']) {
      const result = await lighthouse(`http://${host}:${port}${path}`, {
        port: chrome.port,
        onlyCategories: ['performance'],
        logLevel: 'error',
      })
      if (!result || result.lhr.runtimeError) {
        throw new Error(`Lighthouse failed for ${path}: ${result?.lhr.runtimeError?.message ?? 'no result'}`)
      }

      for (const { audit, label, limit, unit } of budgets) {
        const value = result.lhr.audits[audit]?.numericValue
        if (value === undefined || !Number.isFinite(value) || value > limit) {
          console.error(`${path} ${label}: ${value ?? 'unavailable'}${unit} (budget ${limit}${unit})`)
          process.exitCode = 1
        } else {
          console.log(`${path} ${label}: ${value.toFixed(unit ? 0 : 3)}${unit}`)
        }
      }
    }
  } finally {
    chrome.kill()
  }
} finally {
  await server.close()
}
