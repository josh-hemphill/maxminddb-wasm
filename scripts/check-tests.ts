import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { checkRust, checkSuites } from './gates.ts'

checkSuites(JSON.parse(readFileSync('pnpm-exec-summary.json', 'utf8')).executionStatus)
const output = execFileSync('cargo', ['test', '--locked', '--lib'], { encoding: 'utf8' })
console.log(output)
checkRust(output)
