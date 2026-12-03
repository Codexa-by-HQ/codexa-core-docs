# Codexa HTTP release benchmark

Measured at 2026-11-30T13:01:21.671Z. Artifact: Published jsr:@codexa/http@2.2.0.

Environment: Intel(R) Core(TM) i7-7500U CPU @ 2.70GHz, 4 logical CPUs, Windows_NT 10.0.19045 (x64), deno 2.9.8 (long term support, release, x86_64-pc-windows-msvc), Node 26.13.0.

Load: 50 connections, pipelining 1, 3s discarded warmup, 10s measured, 3 rotated rounds.

- Client and server share one developer machine. These results do not establish production capacity or a universal ranking.
- All targets use the same Deno runtime. The raw Deno baseline uses hand-written matching rather than registering a general-purpose route table.
- Each framework registers 1004 application definitions. A separate information route is not part of the timed workloads.
- Rates are medians of completed responses divided by measured wall time. Displayed p99 is the median of round p99 values, not a pooled histogram.
- POST includes JSON parsing and shared field checks. There is no database, authentication, middleware, schema library, or response cache.
- Client CPU at or above 85 percent of one logical core is flagged as a possible load-generator ceiling.

## GET /hello

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 24954 | 18812 to 25498 | 1.41 | 8.00 | 13.13 |
| Hono 4.13.13 / Deno | 27944 | 7439 to 32602 | 1.39 | 5.00 | 48.23 |
| Plain Deno with manual matching | 36425 | 32266 to 39280 | 1.04 | 2.00 | 8.00 |

## GET /users/:id

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 17363 | 10608 to 25767 | 2.29 | 15.00 | 34.62 |
| Hono 4.13.13 / Deno | 17522 | 14059 to 32844 | 2.41 | 16.00 | 38.01 |
| Plain Deno with manual matching | 34291 | 32659 to 38213 | 1.06 | 2.00 | 6.65 |

## GET varied deep routes (1,000 registrations)

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 19125 | 9881 to 24530 | 2.04 | 10.00 | 33.89 |
| Hono 4.13.13 / Deno | 29066 | 27632 to 29174 | 1.28 | 4.00 | 2.45 |
| Plain Deno with manual matching | 36915 | 20138 to 39757 | 0.96 | 3.00 | 26.83 |

## POST JSON /users

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 20994 | 18822 to 22129 | 1.69 | 9.00 | 6.65 |
| Hono 4.13.13 / Deno | 21292 | 11417 to 24949 | 1.77 | 7.00 | 29.74 |
| Plain Deno with manual matching | 30354 | 29890 to 33386 | 1.23 | 4.00 | 4.97 |

## Verification

Validated responses: 9627448. Samples: 36. Client CPU warning samples: 14. Source unchanged: true.

See measurements.json, raw samples, server logs, source hashes, registry metadata, and deno.lock in the same run directory.
