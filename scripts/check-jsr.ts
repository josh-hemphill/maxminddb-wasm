import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import { pathToFileURL } from 'node:url'

// Inspect only the files in the JSR distribution, without publishing.
export function checkJsr(root: string) {
	const read = (file: string) => readFileSync(join(root, file), 'utf8')
	const config = JSON.parse(read('jsr.json'))
	assert.equal(config.version, JSON.parse(read('package.json')).version)
	assert.deepEqual(config.publish.include, ['bundler', 'README.md'])
	assert.deepEqual(config.publish.exclude, ['!bundler'])
	assert(existsSync(join(root, 'README.md')))
	assert.equal(config.exports, './bundler/index.js')
	const files = new Set(readdirSync(join(root, 'bundler')))
	assert.match(read(config.exports), /@ts-self-types="\.\/index\.d\.ts"/)
	assert(files.has('index.d.ts') && files.has('index_bg.wasm'))
	for (const file of files) {
		if (!file.endsWith('.js') && !file.endsWith('.ts')) continue
		for (const [, path] of read('bundler/' + file).matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']/g)) {
			assert(files.has(posix.normalize(path)), `Missing JSR dependency: ${path}`)
		}
	}
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) checkJsr('.')
