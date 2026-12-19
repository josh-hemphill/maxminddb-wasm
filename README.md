<div align="center">

  <h1><code>maxminddb</code> WASM</h1>

  <strong>A library that enables the usage of MaxmindDB geoIP databases by using the Rust library in a WebAssembly module</strong>

  <p>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/releases"><img src="https://img.shields.io/github/v/tag/josh-hemphill/maxminddb-wasm?sort=semver&style=flat-square" alt="version" /></a>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/josh-hemphill/maxminddb-wasm/ci.yml?label=CI&style=flat-square" alt="CI Status" /></a>
    <a href="https://www.npmjs.com/package/maxminddb-wasm"><img src="https://img.shields.io/npm/v/maxminddb-wasm?label=NPM&message=NPM&logo=nodedotjs&color=informational" alt="NPM" /></a>
    <a href="https://jsr.io/@josh-hemphill/maxminddb-wasm"><img src="https://img.shields.io/jsr/v/%40josh-hemphill/maxminddb-wasm?label=JSR&message=JSR&logo=jsr&color=informational&style=flat-square" alt="jsr.io" /></a>
  </p>
  <p>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src=".github/badges/test-bun.svg" alt="Bun Status" /></a>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src=".github/badges/test-browser.svg" alt="Browser Status" /></a>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src=".github/badges/test-cloudflare.svg" alt="Cloudflare Status" /></a>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src=".github/badges/test-node.svg" alt="Node CJS Status" /></a>
    <a href="https://github.com/josh-hemphill/maxminddb-wasm/actions/workflows/ci.yml"><img src=".github/badges/test-node-module.svg" alt="Node Module Status" /></a>
  </p>
</div>

## About

Uses the [Rust MaxmindDB library](https://crates.io/crates/maxminddb) to create a WASM binary that lets you query MaxMind databases directly in JavaScript/TypeScript.

### Status

  - [x] Node.js
  - [x] Bun
  - [x] Browser
  - [x] Cloudflare Workers

See the [decoder measurements and trade-offs](docs/performance.md).

## Installation

### Node.js / Browser (npm)

```bash
npm install maxminddb-wasm
# or
pnpm add maxminddb-wasm
```

### JSR

```ts
import { Maxmind } from "jsr:@josh-hemphill/maxminddb-wasm";
```

## Usage Examples

### Node.js

```ts
import { readFile } from 'node:fs/promises';
import { Maxmind } from 'maxminddb-wasm/node-module';

const dbFile = await readFile('./GeoLite2-City.mmdb');
const maxmind = new Maxmind(dbFile);
const result = maxmind.lookup_city('8.8.8.8');
console.log(result);

// ASN / ISP database (separate .mmdb file from MaxMind)
const asnDb = await readFile('./GeoLite2-ASN.mmdb');
const asnReader = new Maxmind(asnDb);
console.log(asnReader.lookup_isp('8.8.8.8'));

// Country database
const countryDb = await readFile('./GeoLite2-Country.mmdb');
console.log(new Maxmind(countryDb).lookup_country('8.8.8.8'));
```

### Browser

```ts
import init, { Maxmind } from 'maxminddb-wasm/browser';

await init();

const response = await fetch('/GeoLite2-City.mmdb');
const dbFile = new Uint8Array(await response.arrayBuffer());
const maxmind = new Maxmind(dbFile);
const result = maxmind.lookup_city('8.8.8.8');
```

### Cloudflare Workers

```ts
import init, { Maxmind } from 'maxminddb-wasm/browser';
import wasmModule from 'maxminddb-wasm/browser/index_bg.wasm';

export default {
  async fetch(request, env) {
    await init({ module_or_path: wasmModule });
    const maxmind = new Maxmind(new Uint8Array(env.MAXMIND_DB));
    const ip = request.headers.get('cf-connecting-ip');
    const result = maxmind.lookup_city(ip);
    return new Response(JSON.stringify(result));
  }
};
```

### Bun

```ts
import { Maxmind } from 'maxminddb-wasm/node-module';

const dbFile = await Bun.file('./GeoLite2-City.mmdb').arrayBuffer();
const maxmind = new Maxmind(new Uint8Array(dbFile));
const result = maxmind.lookup_city('8.8.8.8');
```

## Typed GeoLite2 lookups

Some database records contain explicit `null` values. Use the GeoLite2 types
to account for both missing and null fields, including nested records.
The existing method signatures and response interfaces remain available.

| Method | Nullable result type | Example field |
|---|---|---|
| `lookup_city` | `GeoLite2City` | `row.location?.time_zone` |
| `lookup_country` | `GeoLite2Country` | `row.country?.iso_code` |
| `lookup_isp` | `GeoLite2ASN` | `row.asn?.as_num` |

`GeoLite2ASN` represents the full ISP lookup result. `AsnResponse` describes
the nested autonomous system. Localized names are objects keyed by language.

Use a projection to derive your own schema from decoded fields. The callback
controls the output type. It does not decode additional MMDB fields.

```ts
import type { GeoLite2City, GeoLite2Projection, Maxmind } from 'maxminddb-wasm'

function project<Row, Output>(row: Row, select: GeoLite2Projection<Row, Output>): Output {
    return select(row)
}

function region(reader: Maxmind, ip: string) {
    const city: GeoLite2City = reader.lookup_city(ip)
    return project(city, row => ({
        country: row.country?.iso_code ?? 'unknown',
        name: row.city?.names?.en ?? null,
    }))
}
```

## API Reference

### `Maxmind` Class

#### Constructor

```ts
new Maxmind(dbFile: Uint8Array)
```

Creates a new Maxmind instance with the provided database file.

#### Methods

##### `lookup_city(ip: string): CityResponse`

Looks up city information for the given IP address. Also works with **GeoLite2-Country** databases for the overlapping country/continent fields; prefer `lookup_country` when you only need country data.

##### `lookup_country(ip: string): CountryResponse`

Looks up country/continent information for the given IP address. Intended for **GeoLite2-Country** / **GeoIP2-Country** databases (also works with City databases).

##### `lookup_prefix(ip: string): PrefixResponse`

Looks up network prefix information for the given IP address.

##### `lookup_isp(ip: string): IspResponse`

Looks up ISP and ASN fields for the given IP address. The loaded database must be a compatible product (for example **GeoLite2-ASN** or **GeoIP2-ISP**). City databases do not contain these records.

##### `lookup_isp_prefix(ip: string): IspPrefixResponse`

Same as `lookup_isp`, plus the network prefix length for the matched entry (mirrors `lookup_prefix` for city data).

##### `metadata: Metadata`

Read-only property that returns database metadata.

### Response Types

#### `CityResponse`

```ts
interface CityResponse {
    city?: CityRecord;
    continent?: ContinentRecord;
    country?: CountryRecord;
    subdivisions?: SubdivisionRecord[];
    location?: LocationRecord;
}
```

#### `CityRecord`

```ts
interface CityRecord {
    geoname_id?: number;
    names?: Record<string, string>;
}
```

#### `ContinentRecord`

```ts
interface ContinentRecord {
    code?: string;
    geoname_id?: number;
    names?: Record<string, string>;
}
```

#### `CountryRecord`

```ts
interface CountryRecord {
    geoname_id?: number;
    iso_code?: string;
    names?: Record<string, string>;
}
```

#### `CountryResponse`

```ts
interface CountryResponse {
    continent?: ContinentRecord;
    country?: CountryRecord;
}
```

#### `SubdivisionRecord`

```ts
interface SubdivisionRecord {
    geoname_id?: number;
    iso_code?: string;
    names?: Record<string, string>;
}
```

#### `LocationRecord`

```ts
interface LocationRecord {
    latitude?: number;
    longitude?: number;
    time_zone?: string;
}
```

#### `PrefixResponse`

```ts
interface PrefixResponse {
    city: CityResponse;
    prefix_length: number;
}
```

#### `IspResponse`

```ts
interface IspResponse {
    asn?: AsnResponse;
    isp?: string;
    organization?: string;
    mobile_country_code?: string;
    mobile_network_code?: string;
}
```

#### `AsnResponse`

```ts
interface AsnResponse {
    as_num?: number;
    as_organization?: string;
}
```

#### `IspPrefixResponse`

```ts
interface IspPrefixResponse {
    isp: IspResponse;
    prefix_length: number;
}
```

#### `Metadata`

```ts
interface Metadata {
    binary_format_major_version: number;
    binary_format_minor_version: number;
    build_epoch: number;
    database_type: string;
    description: Record<string, string>;
    ip_version: number;
    languages: string[];
    node_count: number;
    record_size: number;
}
```

## Contributing

### Build Setup

For running the automated build (which includes compiling the rust wasm) you'll need the following tools installed:

  - [node](https://nodejs.org/en/download/)
  - [pnpm](https://pnpm.io/installation)
  - [Rust](https://doc.rust-lang.org/cargo/getting-started/installation.html)

Once you have all the necessary tools installed, you can just run `pnpm build`

### Testing

Under `tests/*`, there are tests for each platform that can be run with the `pnpm test` command. On first run, it downloads the City, Country, and ASN MaxMind test databases.
