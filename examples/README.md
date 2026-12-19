# Local City lookup servers

From the repository root, install the workspace and build the bindings.
The last command downloads small, synthetic MaxMind fixtures and verifies
their hashes. These examples require no Cloudflare account.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm exec tsx cli.ts --fetch-test-artifacts
```

## Cloudflare Workers

```sh
cd examples/cloudflare-workers
pnpm seed
pnpm dev
```

The seed command writes the City fixture to the local R2 bucket
`geoip-local` as `city.mmdb`. Both commands use the same local state
directory. The Worker imports compiled WASM and reads through the
`MAXMIND_DB` bucket binding. To test packaging without uploading, run
`pnpm bundle` in this directory.

## Bun

In another terminal, starting at the repository root, run

```sh
cd examples/bun
pnpm dev
```

Bun loads the fixture with `Bun.file` and uses the Node ESM bindings.
Set `MMDB_PATH` to a trusted City database and `PORT` to change the defaults.

## Check either server

Use port 8787 for Workers or 8788 for Bun.

```sh
PORT=8787
curl -fsS "http://127.0.0.1:$PORT/?ip=2a02:d100::1"  # location.time_zone is Europe/Warsaw
curl -fsS "http://127.0.0.1:$PORT/?ip=81.2.69.142"   # country.iso_code is GB
curl -i "http://127.0.0.1:$PORT/?ip=bad"             # 400
curl -i "http://127.0.0.1:$PORT/?ip=127.0.0.1"       # 404
```

A missing or unreadable database returns 503. The next request retries.
Only GET is supported. Stop the servers with Ctrl+C. Run `pnpm check:starters`
from the root for automated tests using temporary ports and isolated R2 state.

## Using your own data

Keep licensed databases and credentials outside the source tree. For a hosted
Worker, configure your own private R2 bucket in the binding and provision the
`city.mmdb` object separately. Check the database's memory footprint against
your runtime limits. The shared handler caches one reader per isolate or
Bun process. Restart or replace the instance to pick up a database update.
These local examples accept a caller-supplied IP. For production, decide
whether to restrict access or use a trusted request address instead.
