# Codexa HTTP release benchmark

Measured at 2026-12-01T07:32:31.922Z. Artifact: Published jsr:@codexa/http@2.2.0.

Environment: Intel(R) Core(TM) i7-7500U CPU @ 2.70GHz, 4 logical CPUs, Windows_NT 10.0.19045 (x64), deno 2.9.8 (long term support, release, x86_64-pc-windows-msvc), Bun 1.4.3, Node 26.13.0.

Load: 50 connections, pipelining 1, 5s discarded warmup, 15s measured, 3 rotated rounds.

- Client and server share one developer machine. These results do not establish production capacity or a universal ranking.
- Targets compare complete framework and runtime combinations: Codexa on Deno and Bun, and NestJS with Express, Fastify, and Express on Node.js. Runtime and adapter costs are included.
- Each framework registers 1004 application definitions. A separate information route is not part of the timed workloads.
- Rates are medians of completed responses divided by measured wall time. Displayed p99 is the median of round p99 values, not a pooled histogram.
- POST includes JSON parsing and shared field checks. There is no database, authentication, custom application middleware, schema library, or response cache.
- Express and NestJS use the same Express release and JSON parser, with ETag generation and the X-Powered-By header disabled. NestJS handles controller routing and response processing.
- Client CPU at or above 85 percent of one logical core is flagged as a possible load-generator ceiling.

## GET /hello

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 7202 | 6227 to 25562 | 6.44 | 47.00 | 68.43 |
| Codexa HTTP 2.2.0 / Bun | 11980 | 11273 to 30005 | 3.69 | 21.00 | 48.83 |
| NestJS 12.6.3 + Express 5.3.0 / Node.js | 15511 | 3883 to 18645 | 2.86 | 15.00 | 50.09 |
| Fastify 5.12.7 / Node.js | 29843 | 25836 to 30490 | 1.32 | 4.00 | 7.17 |
| Express 5.3.0 / Node.js | 18143 | 15604 to 23280 | 2.15 | 13.00 | 16.80 |

## GET /users/:id

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 23438 | 4562 to 24488 | 1.52 | 8.00 | 52.33 |
| Codexa HTTP 2.2.0 / Bun | 25295 | 9985 to 27739 | 1.46 | 6.00 | 37.40 |
| NestJS 12.6.3 + Express 5.3.0 / Node.js | 15607 | 6402 to 17567 | 2.88 | 13.00 | 36.90 |
| Fastify 5.12.7 / Node.js | 24259 | 19785 to 29302 | 1.71 | 9.00 | 15.90 |
| Express 5.3.0 / Node.js | 13640 | 2760 to 13781 | 3.08 | 23.00 | 51.32 |

## GET varied deep routes (1,000 registrations)

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 18672 | 8157 to 19799 | 2.03 | 11.00 | 33.73 |
| Codexa HTTP 2.2.0 / Bun | 24533 | 10279 to 25360 | 1.49 | 6.00 | 34.51 |
| NestJS 12.6.3 + Express 5.3.0 / Node.js | 2777 | 946 to 2809 | 17.43 | 133.00 | 40.01 |
| Fastify 5.12.7 / Node.js | 21319 | 18311 to 24473 | 1.89 | 10.00 | 11.77 |
| Express 5.3.0 / Node.js | 2884 | 2439 to 2940 | 16.71 | 97.00 | 8.14 |

## POST JSON /users

| Target | Median responses/s | Min to max | Mean latency ms | Round p99 ms | CV % |
| --- | ---: | ---: | ---: | ---: | ---: |
| Codexa HTTP 2.2.0 / Deno | 7712 | 5222 to 15115 | 5.90 | 53.00 | 44.94 |
| Codexa HTTP 2.2.0 / Bun | 16036 | 10347 to 23946 | 2.56 | 16.00 | 33.24 |
| NestJS 12.6.3 + Express 5.3.0 / Node.js | 12920 | 3650 to 14088 | 3.27 | 10.00 | 45.70 |
| Fastify 5.12.7 / Node.js | 15494 | 13966 to 21300 | 2.64 | 15.00 | 18.67 |
| Express 5.3.0 / Node.js | 11149 | 4392 to 18857 | 3.94 | 32.00 | 51.54 |

## Verification

Validated responses: 13704597. Samples: 60. Client CPU warning samples: 12. Source unchanged: true.

See measurements.json, raw samples, server logs, source hashes, registry metadata, and deno.lock in the same run directory.
