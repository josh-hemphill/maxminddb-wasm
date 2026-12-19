import { cloudflareTest } from '@cloudflare/vitest-pool-workers'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [cloudflareTest({
		wrangler: { configPath: './wrangler.jsonc' },
		miniflare: { dataBlobBindings: { TEST_DB: '../../tests/.GeoLite2-City-Test.mmdb' } },
	})],
})
