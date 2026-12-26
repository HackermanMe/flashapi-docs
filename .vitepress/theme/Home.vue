<script setup>
import { nextTick, ref } from 'vue'
import { withBase } from 'vitepress'
import versions from '../../site/versions.json'

// The same six requests whichever tab is open: that is the point of the picture
const ANSWERS = [
  ['GET', '/api/orders?total.gte=100', 'filters, search, pages'],
  ['POST', '/api/orders', 'values checked, clear errors'],
  ['POST', '/api/orders/1/restore', 'a delete undone'],
  ['GET', '/api/orders/1/history', 'who changed what'],
  ['GET', '/api/orders/export?format=xlsx', 'CSV, Excel, PDF'],
  ['GET', '/api/orders/stats?groupBy=status', 'figures per group'],
]
const TABS = [
  { id: 'spring', name: 'Spring Boot', code: `@Entity
@FlashEntity(softDelete = true)
public class Order {
    @Id @GeneratedValue Long id;
    @NotBlank String status;
    BigDecimal total;
    LocalDateTime deletedAt;
}` },
  { id: 'python', name: 'Python', code: `class Order(BaseModel):
    status: str
    total: float

app = FlashAPI(models=[
    Model(Order, soft_delete=True),
]).app
` },
  { id: 'client', name: 'React and Vue', code: `const orders = client.entity<Order>('orders')

await orders.list({ filters: { total: { gte: 100 } } })
await orders.create({ status: 'paid', total: 312 })
await orders.restore(1)
await orders.history(1)
await orders.export({ format: 'xlsx' })
await orders.stats({ groupBy: 'status' })` },
]
const tab = ref(0), buttons = ref([])
async function move(event, step) {
  event.preventDefault()
  tab.value = (tab.value + step + TABS.length) % TABS.length
  await nextTick()
  buttons.value[tab.value].focus()
}

const PACKAGES = [
  { id: 'spring', name: 'Spring Boot', install: `io.github.hackermanme:spring-flashapi:${versions.spring}`, needs: 'Java 21, Spring Boot 3.2 to 4.x', guide: '/spring/getting-started' },
  { id: 'python', name: 'Python', install: 'pip install "python-flashapi[fastapi]"', needs: 'FastAPI, Django or Flask, Python 3.10 or later', guide: '/python/integration' },
  { id: 'client', name: 'React and Vue', install: 'npm install @flashapi/client', needs: 'Any browser, Node.js 18 or later, no dependency', guide: '/client/guide' },
]
const copied = ref('')
async function copy({ id, install }) {
  await navigator.clipboard.writeText(install)
  copied.value = id
  setTimeout(() => { copied.value = '' }, 1600)
}

const GONE = [['Search', '/spring/search'], ['filters', '/http#filters'], ['exports', '/spring/export'], ['imports', '/spring/import'], ['figures', '/spring/stats'], ['history', '/spring/audit'], ['restore', '/spring/soft-delete'], ['roles', '/spring/security'], ['tenants', '/spring/multi-tenancy'], ['webhooks', '/spring/webhooks'], ['live events', '/http#live-events'], ['rate limits', '/spring/rate-limiting'], ['repeated requests', '/http#repeated-requests'], ['admin screens', '/client/guide#admin-panel']]
</script>

<template>
  <div class="home">
    <section class="mat">
      <div class="wide hero">
        <div class="pitch">
          <h1><span>Define your models.</span> <span>FlashAPI does the rest.</span></h1>
          <p>A REST API, admin screens and tools for AI agents, from the models you already have.</p>
          <p class="actions">
            <a class="button" :href="withBase('/start')">Get started</a>
            <a class="quiet" :href="withBase('/features')">See what it does</a>
          </p>
        </div>

        <div class="desk">
          <div class="tabs" role="tablist" aria-label="Your code">
            <button v-for="(t, i) in TABS" :id="`tab-${t.id}`" :key="t.id" ref="buttons" role="tab" type="button" :class="t.id"
              :aria-selected="i === tab" aria-controls="sheet" :tabindex="i === tab ? 0 : -1"
              @click="tab = i" @keydown.right="move($event, 1)" @keydown.left="move($event, -1)">{{ t.name }}</button>
          </div>
          <Transition name="swap" mode="out-in">
            <div id="sheet" :key="tab" class="lift" role="tabpanel" :aria-labelledby="`tab-${TABS[tab].id}`">
              <pre class="sheet paper" :class="TABS[tab].id" tabindex="0">{{ TABS[tab].code }}</pre>
            </div>
          </Transition>
          <ul class="answers" aria-label="The routes you get">
            <li v-for="([verb, path, what], i) in ANSWERS" :key="path" class="lift" :style="{ '--i': i }">
              <span class="paper"><code><b>{{ verb }}</b> {{ path }}</code><em>{{ what }}</em></span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="wide gone">
      <h2>What you no longer write</h2>
      <p><template v-for="([word, to], i) in GONE" :key="word"><a :href="withBase(to)">{{ word }}</a>{{ i < GONE.length - 1 ? ', ' : '.' }}</template></p>
      <p class="after">Your business rules stay yours: <a :href="withBase('/spring/custom-service')">your own service or route</a> takes over where you want, with the same security and the same history.</p>
    </section>

    <section class="wide packages">
      <h2>Three packages, one API</h2>
      <div v-for="p in PACKAGES" :key="p.id" class="lift">
        <article class="paper" :class="p.id">
          <h3><a :href="withBase(`/${p.id}/`)">{{ p.name }}</a></h3>
          <div class="install">
            <code>{{ p.install }}</code>
            <button type="button" @click="copy(p)">{{ copied === p.id ? 'Copied' : 'Copy' }}</button>
            <p>{{ p.needs }}</p>
          </div>
          <p class="links"><a :href="withBase(p.guide)">Guide</a><a :href="withBase(`/${p.id}/changelog`)">Version {{ versions[p.id] }}</a></p>
        </article>
      </div>
    </section>

    <section class="wide agent">
      <div class="lift"><img :src="withBase('/agent.webp')" width="1000" height="1194" loading="lazy" alt="A paper robot marked MCP asks to delete an order. A card shows the order, and a finger presses Approve."></div>
      <div>
        <h2>Agents ask. People decide.</h2>
        <p>Turn on the MCP server, and an AI agent uses your models as tools, with the rights of the user it works for. Never more.</p>
        <p>It can try a change without making it. A delete waits until a person approves, and the history says which agent asked.</p>
        <p class="actions"><a class="button" :href="withBase('/spring/mcp')">With Spring Boot</a><a class="button" :href="withBase('/python/mcp')">With Python</a></p>
      </div>
    </section>
  </div>
</template>
