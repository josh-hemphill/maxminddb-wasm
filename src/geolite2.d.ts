// Tsify emits optional fields for Rust Options. JSON serialization also
// produces explicit nulls, including in nested records and subdivisions.
type GeoLiteFields<T> = T extends Array<infer Item>
    ? GeoLiteFields<Item>[]
    : string extends keyof T ? Partial<T>
    : T extends object
        ? { [K in keyof T]: GeoLiteFields<T[K]> | ({} extends Pick<T, K> ? null : never) }
        : T;

/** Nullable result of lookup_city on a City database. */
export type GeoLite2City = GeoLiteFields<CityResponse>;
/** Nullable result of lookup_country on a Country database. */
export type GeoLite2Country = GeoLiteFields<CountryResponse>;
/** Full lookup_isp result. The autonomous system is nested under asn. */
export type GeoLite2ASN = GeoLiteFields<IspResponse>;
/** Transform a decoded record into an application-specific value. */
export type GeoLite2Projection<Row, Output> = (record: Row) => Output;
