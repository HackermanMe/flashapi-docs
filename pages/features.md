# What each version does

The two servers answer the same requests in the same way. This page says what is on from the start, what you turn on, and where they still differ.

"On" means there is nothing to write. Otherwise, the cell shows what to write.

## Reading

| | Spring Boot | Python |
|---|---|---|
| List, pages, sort | On | On |
| [11 filter operators](/http#filters) | On | On |
| Search in the texts | [On](/spring/search) | [On](/python/features#full-text-search) |
| Choose the fields, `?fields=` | [On](/spring/field-selection) | On |
| Include a relation, `?expand=` | [On](/spring/relations) | [On](/python/relations) |
| Filter by a relation, `?customer.name=` | [On](/spring/relation-filters) | Not available |
| Figures per group | [On](/spring/stats) | [On](/python/features#figures) |
| Export to CSV | [On](/spring/export) | [On](/python/features#export) |
| Export to Excel | Add `poi-ooxml` | Add `openpyxl` |
| Export to PDF | Add JasperReports, [your templates](/spring/pdf-templates) | Add `reportlab` |
| Cache of the answers | [`cache = true`](/spring/cache) | [`cache=True`](/python/customization) |

## Writing

| | Spring Boot | Python |
|---|---|---|
| Create, update, delete | On | On |
| Many records in one request | [On](/spring/bulk) | [On](/python/features#bulk-operations) |
| Import a CSV or Excel file | [`importable = true`](/spring/import) | [`importable=True`](/python/import) |
| Delete, then restore | [`softDelete = true`](/spring/soft-delete) | [`soft_delete=True`](/python/features#soft-delete--restore) |
| History of each record | [On](/spring/audit) | [On](/python/features#audit-trail) |
| Run a repeated request once | [One property](/spring/idempotency) | [`idempotency=True`](/python/customization) |
| Your code around a write | [Lifecycle hooks](/spring/lifecycle-hooks) | [Hooks](/python/custom-logic#hooks-your-code-around-every-write) |
| Your own routes, same rules | [`@FlashRoute`](/spring/custom-service) | [`entity=` and `operation=`](/python/custom-logic#a-route-of-your-own-with-the-rules-of-a-model) |
| Counters kept up to date | [`@FlashCounter`](/spring/counters) | Not available |
| A limit on the number of records | [`maxRecords`](/spring/feature-guard) | Not available |

## Who may do what

| | Spring Boot | Python |
|---|---|---|
| Roles, per operation | [`@FlashSecured`](/spring/security) | [`access=`](/python/authentication) |
| One tenant never sees another | [`tenantField`](/spring/multi-tenancy) | [`scope="tenant"`](/python/authentication#tenant-isolation) |
| Users only see their own records | [`ownerReads = true`](/spring/security#private-records) | [`scope="owner"`](/python/authentication#owner-isolation) |
| The author is filled in for you | [`currentUserField`](/spring/current-user-field) | `current_user_field=` |
| Fields hidden, read-only, write-only | [Annotations](/spring/annotations) | [Options of the field](/python/features#field-visibility) |
| Limit the number of requests | [`rateLimit = true`](/spring/rate-limiting) | [`rate_limit=100`](/python/features#rate-limiting) |

## Telling the others

| | Spring Boot | Python |
|---|---|---|
| [AI agents (MCP)](/http#ai-agents) | [Two properties](/spring/mcp) | [`mcp=`](/python/mcp) |
| Live events | [Add the WebSocket starter](/spring/websocket) | [On](/python/features#real-time-events), except with Django |
| Webhooks | [`webhook = true`](/spring/webhooks) | [`webhook_urls=`](/python/features#webhooks) |
| OpenAPI and Swagger UI | [On](/spring/openapi) | On |
| Dashboard | [One property](/spring/dashboard) | [On](/python/features#dashboard) |

## In production

| | Spring Boot | Python |
|---|---|---|
| Several instances | [Redis or the database](/spring/scaling) | Redis for the cache |
| Metrics and traces | [Micrometer](/spring/observability) | Not available |
| Native executable | [GraalVM](/spring/native-image) | |

## In the client

`@flashapi/client` calls all of the above from TypeScript, and draws it in React and Vue: [tables](/client/guide#flashtable), [forms](/client/guide#flashform), [figures](/client/guide#flashstats), [import and history](/client/guide#flashimport-and-flashhistory), [the approval of what an agent asks](/client/guide#flashapproval), or [all of it in one panel](/client/guide#admin-panel).
