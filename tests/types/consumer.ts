import type {
	Maxmind, CityResponse, CountryResponse, IspResponse, AsnResponse,
	GeoLite2City, GeoLite2Country, GeoLite2ASN, GeoLite2Projection,
} from 'maxminddb-wasm'

type IsAny<T> = 0 extends (1 & T) ? true : false
type Assert<T extends true> = T
type Equal<A, B> = [A, B] extends [B, A] ? true : false

declare const reader: Maxmind
const city: CityResponse = reader.lookup_city('67.43.156.1')
const country: CountryResponse = reader.lookup_country('2.125.160.216')
const isp: IspResponse = reader.lookup_isp('2c0f:ff80::')
const nested: AsnResponse | undefined = isp.asn
const prefix: number = reader.lookup_prefix('67.43.156.1').prefix_length
const database: string = reader.metadata.database_type

const rows: [GeoLite2City, GeoLite2Country, GeoLite2ASN] = [city, country, isp]
const sparse: GeoLite2City = { city: null, subdivisions: [{ names: null }], country: { iso_code: null } }
const language: string | undefined = rows[0].country?.names?.en
const legacy: GeoLite2Country = {}
const envelope: GeoLite2ASN = { asn: { as_num: 237 }, isp: null }

function apply<Row, T>(record: Row, project: GeoLite2Projection<Row, T>): T {
	return project(record)
}
const value = apply(rows[0], row => ({ kind: 'region' as const, code: row.country?.iso_code }))
type Inferred = Assert<Equal<typeof value, { kind: 'region', code: string | null | undefined }>>
type NoAny = Assert<Equal<IsAny<
	ReturnType<Maxmind['lookup_city']> | ReturnType<Maxmind['lookup_country']> |
	ReturnType<Maxmind['lookup_isp']> | GeoLite2City | GeoLite2Country | GeoLite2ASN |
	NonNullable<GeoLite2ASN['asn']>['as_num'] | NonNullable<GeoLite2City['country']>['iso_code'] |
	NonNullable<GeoLite2Country['continent']>['code'] | typeof value
>, false>>

// @ts-expect-error absent city requires a guard
rows[0].city.names
// @ts-expect-error nullable ISO code is not a required string
const iso: string = rows[1].country!.iso_code
// @ts-expect-error ASN is nested
rows[2].as_num
// @ts-expect-error no city in a Country response
rows[1].city
// @ts-expect-error a projection must return the declared type
const bad: GeoLite2Projection<GeoLite2City, number> = row => row.country?.iso_code
