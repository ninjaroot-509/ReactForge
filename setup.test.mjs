import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('project prerequisites', () => {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 22)
  const readme = readFileSync('README.md', 'utf8')
  assert.ok(readme.includes('ReactForge'))
  assert.ok(readme.includes('## Plan de travail'))
})
