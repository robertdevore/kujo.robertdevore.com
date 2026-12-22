## Mental model

Persistence turns temporary results into future inputs. That makes a stored format an interface: tomorrow's process needs to know what the fields mean and how to reject an unsupported version.

## Native contract

Kujo provides JSON and other structured-file helpers as well as database APIs. JSON serialization has deterministic ordering contracts but only accepts supported values. Convert runtime structs to selected dictionaries before serializing. Invalid JSON and non-finite numbers must not silently become valid state.

Database operations require database authority. SQLite is useful for local state; an in-memory database gives a deterministic test without leaving a file. Use parameterized query values rather than composing SQL from untrusted strings. Inspect the current db_execute and db_query signatures for your runtime.

The lesson example shows a serialization round trip for versioned file data. The native project adds an in-memory SQLite contract test. These are different storage choices around the same domain model, not reasons to leak database row encodings into every function.

## Professional pattern

Validate before saving and again when loading. Include a schema version. For a format change, write a migration with fixtures covering old and new state. Prefer atomic publication when the native write contract supports it, and retain failure evidence instead of leaving a partially written file that looks complete.

A local database is not automatically private. File permissions, backups, and the process's authority remain relevant. Do not store raw credentials or entire model prompts when an identifier or redacted receipt with explicit size limits would suffice.

## Common mistakes

Do not use a timestamp as the only identity for reproducible evidence. Do not equate deterministic serialization with semantically correct content. A perfectly stable JSON object can still contain the wrong count. Test the calculation independently of the round trip.

## Working example

{{example}}

## Run it

From the course repository root, use the pinned Kujo 1.11.0 runtime.

{{command}}

{{output}}

## Break it and diagnose it

The persisted representation is malformed. Loading must reject it rather than return an apparently empty state.

{{broken}}

{{diagnostic}}

## Exercise

Create a versioned local state file and a migration fixture. Validate both before and after serialization. Run the supplied SQLite test and explain which capability it needs independently of file flags.

## Checkpoint

- I treat stored data as a versioned interface.
- I test values as well as serialization.
- I keep database and filesystem authority distinct.

## Count slides for a client review

[Kujo Presentations 0.4.0](https://docs.kujolang.ai/showcases/presentations/) added 102 new decks to the four original demos. Suppose a reviewer needs to check just two proposals before a client meeting. Open [Northline HVAC](https://presentations.kujolang.ai/northline-hvac/) and [Brassline Plumbing](https://presentations.kujolang.ai/brassline-plumbing/). Each has eight slides.

The [review list example](/examples/supplemental/presentations.kujo) stores each deck’s URL slug and slide count in JSON. It reads the list back, checks the schema and prints the review links and total. The list is a snapshot you can use offline. The program never fetches the slides.

From the course repository root, run the example.

```bash
kujo run --untrusted examples/supplemental/presentations.kujo
```

Expect two links followed by `16`. Change the plumbing count to `7` and run it again. The JSON still parses, but the total fails the check. Change the count to `0` and the program stops earlier. Which check caught each mistake?

## PostgreSQL beyond the local build

Kujo 1.5.0 adds db_pool_postgres_tls for verified TLS pooling. The API requires an explicit TCP hostname and caller-supplied PEM CA bundle, verifies the certificate chain and hostname, and bounds connection, acquisition, and statement time. The legacy db_pool PostgreSQL path does not provide that TLS contract.

Release each lease exactly once to the same pool. Before reuse, the verified pool rolls back, discards session state, and restores the statement timeout; failed resets evict connections. During shutdown, stop accepting work, drain requests within an application deadline, then close the pool.

This course's executable persistence build remains offline SQLite. The PostgreSQL pool discussion is source-reviewed against the [tagged contract and its dedicated local-server harness](https://github.com/kujolang/kujo/blob/v1.8.1/docs/POSTGRES_TLS_POOL.md); it is not a claim that the course ran a live PostgreSQL service. Database capability controls and verified TLS do not replace application authorization or tenant-isolation tests.

## CSV is a table contract

In 1.8.1, to_csv accepts VM dictionary literals and orders the first row's columns lexicographically. Later missing cells and nulls produce empty cells. Duplicate input headers, extra columns in later rows, and unsupported compound cells raise errors instead of silently losing data. Project heterogeneous rows onto an explicit set of columns and serialize compound values before export. Consumers should read headers rather than assume source insertion order.

The release also makes database pool admission FIFO and wakes waiting callers when capacity returns. Connection setup and health checks remain outside the admission queue. This does not establish transaction ordering or replace acquisition deadlines.

## Headerless CSV in 1.9

Use `parse_csv_rows(text)` when every record is data. It returns arrays of strings and preserves leading zeros, decimal spelling and empty fields. All rows must have the same width; malformed quotes and inconsistent widths raise errors. Input is bounded to 8 MiB and 1,000,000 total fields. The existing `parse_csv` still treats the first record as headers and performs numeric conversion.

The [1.9 contract example](/examples/supplemental/v1-9-contracts.kujo) checks that `001` and `2.00` survive parsing as strings. Exercise: parse an identifier column without losing its leading zeros, then explicitly convert only the quantity column.

## JSON numeric and key boundaries in 1.10

Decimal and exponent tokens parse to correctly rounded IEEE-754 values. An integer token such as `9007199254740993` retains its integer value, while `9007199254740993.0` rounds to the nearest representable float. Correct rounding does not make arbitrary decimal values exact. Preserve identifiers as strings when their spelling or precision matters.

JSON object keys serialize lexicographically across dictionary representations: `"10"` precedes `"2"`. Neither numeric key order nor struct-like declaration order is a JSON serialization contract. The [1.10 contract example](/examples/supplemental/v1-10-contracts.kujo) asserts these numeric and ordering boundaries.
