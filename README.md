# FlashAPI documentation

The site shared by [spring-flashapi](https://github.com/HackermanMe/spring-flashapi), [flashapi](https://github.com/HackermanMe/flashapi) and [flashapi-client](https://github.com/HackermanMe/flashapi-client): https://hackermanme.github.io/flashapi-docs/

```bash
npm ci
npm run dev
```

| What you want to change | Where |
|---|---|
| A guide, the overview or the changelog of a package | In the repository of the package: `docs/`, `README.md`, `CHANGELOG.md` |
| Home, Get started, Features, HTTP API | `pages/` and `.vitepress/theme/Home.vue` |
| The examples of filters and refusals | `cases.json`, the contract tested by the three repositories |
| The order of the guides | `.vitepress/config.mjs`. A guide that is not listed appears under "More" |

`sync.mjs` gathers all of it in `site/`, which is not committed. The site is built again each night, on every push here, and by hand from the Actions tab. A link to a page that does not exist stops the build: the site online stays as it was.

`overrides/` holds corrections of guides that are waiting to be merged in their repository. Delete a file there once its pull request is merged.
