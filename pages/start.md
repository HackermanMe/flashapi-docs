# Get started

FlashAPI reads the models you already have and serves them as a REST API. Pick your server, then connect an interface or an AI agent: those steps are the same for both.

## 1. Serve a model

### Spring Boot

Java 21 or later, Spring Boot 3.2 or later (4.x included), Spring Data JPA.

```xml
<dependency>
    <groupId>io.github.hackermanme</groupId>
    <artifactId>spring-flashapi</artifactId>
    <version>%spring%</version>
</dependency>
```

::: code-group

```java [Order.java]
@Entity
@FlashEntity(softDelete = true)
@Table(name = "orders")
public class Order {
    @Id @GeneratedValue Long id;
    @NotBlank String status;
    BigDecimal total;
    LocalDateTime deletedAt;
}
```

```java [ShopApplication.java]
@SpringBootApplication
@EnableFlashApi
public class ShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }
}
```

:::

`@NotBlank` comes with `spring-boot-starter-validation`. Run the application: the API is on `http://localhost:8080/api`, its documentation on `/api/docs`.

[All the steps for Spring Boot](/spring/getting-started)

### Python

Python 3.10 or later, with FastAPI, Django or Flask. Models can be Pydantic, SQLAlchemy, Django or dataclasses.

```bash
pip install "python-flashapi[fastapi]==%python%"
```

```python
# main.py
from pydantic import BaseModel
from flashapi import Model
from flashapi.fastapi import FlashAPI

class Order(BaseModel):
    status: str
    total: float

app = FlashAPI(models=[Model(Order, soft_delete=True)]).app
```

```bash
uvicorn main:app --reload
```

The API is on `http://localhost:8000/api`, its documentation on `/docs`.

[Django, Flask and existing projects](/python/integration)

## 2. Try it

```bash
curl -X POST localhost:8080/api/orders -H "Content-Type: application/json" \
     -d '{"status": "paid", "total": 312}'

curl "localhost:8080/api/orders?total.gte=100&sort=total,desc"
curl "localhost:8080/api/orders/stats?groupBy=status&metrics=sum:total"
curl -X DELETE localhost:8080/api/orders/1
curl -X POST localhost:8080/api/orders/1/restore
curl localhost:8080/api/orders/1/history
```

With Python, the port is 8000. Every route is described in [HTTP API](/http).

## 3. Connect an interface

```bash
npm install @flashapi/client
```

::: code-group

```tsx [React]
import { FlashClient } from '@flashapi/client'
import { FlashAdmin } from '@flashapi/client/react'
import '@flashapi/client/styles.css'

const client = new FlashClient({ baseUrl: 'http://localhost:8080/api' })

export default () => <FlashAdmin client={client} title="My shop" lang="en" />
```

```vue [Vue]
<script setup>
import { FlashClient } from '@flashapi/client'
import { FlashAdmin } from '@flashapi/client/vue'
import '@flashapi/client/styles.css'

const client = new FlashClient({ baseUrl: 'http://localhost:8080/api' })
</script>

<template>
  <FlashAdmin :client="client" title="My shop" lang="en" />
</template>
```

```ts [Without a framework]
import { FlashClient } from '@flashapi/client'

interface Order { id: number; status: string; total: number }

const client = new FlashClient({ baseUrl: 'http://localhost:8080/api' })
const orders = client.entity<Order>('orders')

const { data } = await orders.list({ filters: { total: { gte: 100 } }, sort: 'total,desc' })
```

:::

If the interface is served from another address than the API, the browser needs [CORS](/client/guide#cors-the-1-frontend-issue) to be allowed on the server.

[The client, screen by screen](/client/guide)

## 4. Connect an AI agent

Off by default. Turn it on, with a secret of at least 32 characters:

::: code-group

```yaml [Spring Boot]
flashapi:
  mcp:
    enabled: true
    secret: ${APPROVAL_SECRET}
```

```python [Python]
import os
from flashapi import MCP

app = FlashAPI(models=[Order], mcp=MCP(secret=os.environ["APPROVAL_SECRET"])).app
```

:::

Then give your agent the address `/api/mcp`. It works with the rights of the user it acts for, and a person approves each delete.

[Agents with Spring Boot](/spring/mcp) and [with Python](/python/mcp)

## Before production

An API without rules is open to everybody. Say who may do what: [with Spring Security](/spring/security) or [with an `AuthBackend`](/python/authentication).
