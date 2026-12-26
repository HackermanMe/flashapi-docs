# HTTP API

Both servers have the same routes, the same parameters and the same answers. That is why one client works with both. The examples of [filters](#filters) and [refusals](#what-is-refused) below come from the file that the tests of the three repositories run.

## Routes

For a model `Order`:

| Request | Does |
|---|---|
| `GET /api/orders` | List, page by page |
| `GET /api/orders/1` | Read one |
| `POST /api/orders` | Create: `201` |
| `PUT /api/orders/1` | Update the fields you send |
| `DELETE /api/orders/1` | Delete: `204` |
| `POST /api/orders/1/restore` | Undo a delete, when soft delete is on: `204` |
| `GET /api/orders/1/history` | Who changed what, latest first |
| `POST`, `PUT`, `DELETE /api/orders/bulk` | Create, update or delete many |
| `GET /api/orders/export?format=csv` | The list as a file: `csv`, `xlsx` or `pdf` |
| `GET /api/orders/stats?groupBy=status` | Counts, sums, averages |
| `POST /api/orders/import` | Create from a file, when import is on |
| `GET /api/describe` | What this user may do, for interfaces |

With Django, addresses end with a slash. The address of the OpenAPI document is `/api/docs/openapi.json` with Spring, `/openapi.json` with FastAPI, `/api/openapi.json` with Flask and Django.

## Answers

One record is in `data`. A list adds its `meta`. Pages start at 0, with 20 records unless you say otherwise.

```json
{
  "data": [{ "id": 1, "status": "paid", "total": 312.0 }],
  "meta": { "page": 0, "size": 20, "totalElements": 1, "totalPages": 1 }
}
```

A bulk request writes each item alone. `errors` says which ones were refused, by their position:

```json
{
  "data": [{ "id": 2, "status": "paid", "total": 1 }],
  "errors": [{
    "index": 1,
    "code": "VALIDATION_FAILED",
    "details": [{ "field": "status", "message": "must not be blank" }]
  }],
  "meta": { "total": 2, "succeeded": 1, "failed": 1 }
}
```

## Parameters of a list

| Parameter | Example | |
|---|---|---|
| `page`, `size` | `?page=2&size=50` | 100 records at most, unless you change it |
| `sort` | `?sort=total,desc` | |
| `search` | `?search=oak` | Looks at every text, in any case |
| `fields` | `?fields=id,status` | Only these fields |
| `expand` | `?expand=customer` | The related record, not only its id |
| `deleted` | `?deleted=true` | The deleted records, when soft delete is on |
| `{field}.{operator}` | `?total.gte=100` | [Filters](#filters), combined with AND |

An export takes the same filters, search and sort.

## Filters

`?status=paid` is short for `?status.eq=paid`. The operators are `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `contains`, `startswith`, `endswith`, `isnull` and `in`.

With these records:

%records%

each server answers:

%lists%

## What is refused

A typing mistake is an error, never a list that ignores it:

%refused%

An error is a problem document ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)). Decide on `code`, it does not change. Show `detail`, it is in the language of the reader with Spring.

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Some values are refused",
  "instance": "/api/orders",
  "code": "VALIDATION_FAILED",
  "details": [{ "field": "status", "message": "must not be blank" }],
  "correlationId": "75ca6bf4-d37e-44fe-ab37-81fbf2a94416"
}
```

The codes are listed in [Error handling](/spring/error-handling) for Spring Boot and [Errors](/python/errors) for Python.

## Repeated requests

When it is on, send an `Idempotency-Key` header with a write. The same key and the same request get the stored answer, with `Idempotency-Replay: true`, and nothing is written twice. The same key with another request is a `422`, and a `409` while the first one is still running.

## Live events

Connect to `/api/ws` and say what you want to hear:

```json
{ "action": "subscribe", "topic": "/topic/orders" }
```

```json
{
  "type": "ENTITY_UPDATED",
  "entity": "Order",
  "path": "orders",
  "data": { "id": 1, "status": "shipped", "total": 312.0 },
  "timestamp": "2026-12-25T16:56:39Z"
}
```

`/topic/entities` sends everything. Django has no live events.

## AI agents

When it is on, `POST /api/mcp` is a [Model Context Protocol](https://modelcontextprotocol.io) server. For `Order`, an agent gets `list_orders`, `stats_orders`, `get_order`, `create_order`, `update_order`, `delete_order`, `order_history` and `restore_order`, minus what its user may not do.

Writes accept `dry_run`. A delete changes nothing until a person approves it:

```json
{
  "status": "approval_required",
  "message": "Nothing was changed. A person must open approval_url and confirm.",
  "approval_url": "https://shop.example/api/mcp/approvals?token=...",
  "expires_at": 1798218639,
  "preview": { "dry_run": true, "would_delete": { "id": 1, "status": "paid" } }
}
```

The history then says who approved, and through which agent: `"via": "mcp: robot/1.0, approved"`.
