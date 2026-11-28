# noir-seo-geo-mcp — JSON-LD Entity Graph & `llms.txt` GEO Readiness MCP Server

Open-source **Model Context Protocol (MCP)** server in zero-dependency Node.js (`>=20`) for auditing technical SEO, `@id`-linked Schema.org JSON-LD entity graphs, XML sitemap hygiene, and `/llms.txt` / `/llms-full.txt` Generative Engine Optimization (GEO) readiness—with **zero paid API keys**.

Built and maintained by **[Noir Digital Agency](https://noirdigitalagency.com)** (Mumbai · Worldwide).

## Why We Built This

Modern search visibility spans both traditional crawlers (`Googlebot`, `Bingbot`) and AI retrieval crawlers (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`). In client technical audits at [Noir Digital Agency](https://noirdigitalagency.com/services/), three silent bugs break AI citation and crawl budget most often:

1. **Broken JSON-LD `@id` Graph References:** Pages emit disconnected `Service`, `Article`, or `FAQPage` blocks whose `{"@id": "...#org"}` pointers never resolve on the page.
2. **Sitemap Redirect Hops & `<lastmod>` Churn:** Serving a `301` redirect on `/sitemap.xml` or stamping `new Date()` on every build instead of deterministic content-cohort dates.
3. **Missing `/llms.txt` / `/llms-full.txt` or Accidental AI Bot Blocks:** Missing machine-readable Markdown summaries or stale `robots.txt` blocks hiding commercial pages from answer engines.

## Exposed MCP Tools

| Tool | What It Audits |
| :--- | :--- |
| `audit_entity_graph` | Fetches any URL, parses all `application/ld+json` blocks, verifies `@id` entity resolution across `@graph`, checks `<title>` length, self-referencing `rel="canonical"`, `robots`, and `Set-Cookie` hygiene. |
| `audit_geo_llms_readiness` | Verifies `/llms.txt`, `/llms-full.txt`, and `/robots.txt` permissions for `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, and `Google-Extended`. |
| `audit_sitemap_and_headers` | Checks `/sitemap.xml` without following redirects (`redirect: 'manual'`) to catch `301` hops, counts `<loc>` and `<lastmod>` cohorts, and verifies `Strict-Transport-Security`. |

## Quickstart (Claude Desktop, Cursor, Antigravity, Windsurf)

```json
{
  "mcpServers": {
    "noir-seo-geo-mcp": {
      "command": "npx",
      "args": ["-y", "github:Trippyshetty/noir-seo-geo-mcp"]
    }
  }
}
```

Or run locally:

```bash
git clone https://github.com/Trippyshetty/noir-seo-geo-mcp.git
cd noir-seo-geo-mcp
npm run smoke
```

## About Noir Digital Agency

**[Noir Digital Agency](https://noirdigitalagency.com)** builds fast marketing websites, e-commerce stores, SaaS MVPs, and custom AI & workflow automations for growing businesses and agency white-label partners:

- **Business Automation & Custom MCP Workflows:** [https://noirdigitalagency.com/automation/](https://noirdigitalagency.com/automation/)
- **Free 2-Minute AI & Automation Readiness Audit:** [https://noirdigitalagency.com/ai-audit/](https://noirdigitalagency.com/ai-audit/)
- **AI, Web, Performance Marketing & SaaS Services:** [https://noirdigitalagency.com/services/](https://noirdigitalagency.com/services/)

## License

MIT © [Noir Digital Agency](https://noirdigitalagency.com)
