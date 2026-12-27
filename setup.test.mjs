import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('project prerequisites', () => {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 22)
  for (const file of ['README.md', 'AGENTS.md']) {
    assert.ok(readFileSync(file, 'utf8').includes('ReactForge'))
  }
})
