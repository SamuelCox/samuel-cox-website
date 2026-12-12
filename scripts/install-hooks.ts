import { execFileSync } from 'node:child_process'
import { chmodSync } from 'node:fs'

chmodSync('.githooks/pre-commit', 0o755)
execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks'], {
  stdio: 'inherit',
})
