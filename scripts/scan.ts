import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const snapshot = process.argv.includes('--staged')
  ? mkdtempSync(join(tmpdir(), 'samuel-website-scan-'))
  : undefined

try {
  if (snapshot) {
    const prefix = `${snapshot.replaceAll('\\', '/')}/`
    execFileSync('git', ['checkout-index', '--all', `--prefix=${prefix}`], { stdio: 'inherit' })
  }

  const result = spawnSync('trivy', [
    'fs', '--scanners', 'vuln,secret,misconfig', '--include-dev-deps', '--severity', 'HIGH,CRITICAL',
    '--exit-code', '1', '--skip-dirs', '.git', '--skip-dirs', 'node_modules',
    '--skip-dirs', 'dist', snapshot ?? '.',
  ], { stdio: 'inherit' })

  if (result.error && 'code' in result.error && result.error.code === 'ENOENT') {
    console.error('Install Trivy and make it available on PATH. See README.md.')
  } else if (result.error) {
    console.error(result.error.message)
  }
  process.exitCode = result.status ?? 1
} finally {
  if (snapshot) {
    rmSync(snapshot, { recursive: true, force: true })
  }
}
