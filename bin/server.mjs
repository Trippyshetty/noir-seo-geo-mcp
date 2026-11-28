#!/usr/bin/env node
/**
 * noir-seo-geo-mcp — Zero-Paid-API Technical SEO & GEO Entity Graph Auditor
 * Built by Noir Digital Agency (https://noirdigitalagency.com)
 */

import readline from 'node:readline';

const UA = 'NoirSeoGeoMcp/1.0 (+https://noirdigitalagency.com/automation/)';

const TOOLS = [
  {
    name: 'audit_entity_graph',
    description:
      'Fetches any URL and audits its HTML title, meta description, self-referencing canonical, robots directives, and JSON-LD @graph (@id resolution across Organization, WebSite, Service, FAQPage, Dataset, BreadcrumbList).',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Absolute https:// URL to audit' },
      },
      required: ['url'],
    },
  },
  {
    name: 'audit_geo_llms_readiness',
    description:
      'Audits a domain for Generative Engine Optimization (GEO) readiness: checks /llms.txt, /llms-full.txt, and /robots.txt permissions for GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, and Google-Extended.',
    inputSchema: {
      type: 'object',
      properties: {
        origin: { type: 'string', description: 'Site origin, e.g. https://noirdigitalagency.com' },
      },
      required: ['origin'],
    },
  },
  {
    name: 'audit_sitemap_and_headers',
    description:
      'Audits /sitemap.xml for direct HTTP 200 status (flagging 301 redirect hops), <loc> count, deterministic <lastmod> hygiene, HSTS, and Set-Cookie headers.',
    inputSchema: {
      type: 'object',
      properties: {
        origin: { type: 'string', description: 'Site origin, e.g. https://noirdigitalagency.com' },
      },
      required: ['origin'],
    },
  },
];

async function auditEntityGraph({ url }) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    signal: AbortSignal.timeout(12000),
  });
  const html = await res.text();
  const title = (/<title[^>]*>([^<]*)<\/title>/i.exec(html) || [])[1]?.trim() || null;
  const canonical =
    (/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i.exec(html) ||
      /<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["']/i.exec(html) ||
      [])[1] || null;
  const robots =
    (/<meta[^>]+name=["']robots["'][^>]*content=["']([^"']*)["']/i.exec(html) || [])[1] ||
    'index, follow';

  const nodes = [];
  const parseErrors = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      const list = Array.isArray(parsed) ? parsed : parsed['@graph'] ? parsed['@graph'] : [parsed];
      nodes.push(...list);
    } catch (err) {
      parseErrors.push(err.message);
    }
  }

  const definedIds = new Set(nodes.map((n) => n['@id']).filter(Boolean));
  const referencedIds = [];
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) return obj.forEach(walk);
    if (obj['@id'] && Object.keys(obj).length === 1) referencedIds.push(obj['@id']);
    Object.values(obj).forEach(walk);
  };
  nodes.forEach(walk);
  const unresolvedRefs = referencedIds.filter((id) => !definedIds.has(id));
  const schemaTypes = [...new Set(nodes.flatMap((n) => [].concat(n['@type'] || [])))];

  return {
    url,
    httpStatus: res.status,
    setCookiePresent: Boolean(res.headers.get('set-cookie')),
    title,
    titleLength: title ? title.length : 0,
    canonical,
    canonicalMatchesUrl: canonical === url,
    robots,
    schemaTypes,
    definedEntityIds: [...definedIds],
    unresolvedEntityRefs: unresolvedRefs,
    jsonLdParseErrors: parseErrors,
  };
}

async function auditGeoReadiness({ origin }) {
  const base = origin.replace(/\/+$/, '');
  const [robotsRes, llmsRes, llmsFullRes] = await Promise.all([
    fetch(base + '/robots.txt', { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) }),
    fetch(base + '/llms.txt', { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) }),
    fetch(base + '/llms-full.txt', { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) }),
  ]);
  const robotsTxt = robotsRes.ok ? await robotsRes.text() : '';
  const llmsTxt = llmsRes.ok ? await llmsRes.text() : '';
  const llmsFullTxt = llmsFullRes.ok ? await llmsFullRes.text() : '';

  const aiBots = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'];
  const blockedBots = aiBots.filter((bot) =>
    new RegExp('User-agent:\\s*' + bot + '[\\s\\S]*?Disallow:\\s*\\/\\s*$', 'im').test(robotsTxt),
  );

  return {
    origin: base,
    robotsStatus: robotsRes.status,
    llmsTxtStatus: llmsRes.status,
    llmsTxtBytes: Buffer.byteLength(llmsTxt, 'utf8'),
    llmsFullTxtStatus: llmsFullRes.status,
    llmsFullTxtBytes: Buffer.byteLength(llmsFullTxt, 'utf8'),
    blockedAiBots: blockedBots,
    geoReady: llmsRes.status === 200 && blockedBots.length === 0,
  };
}

async function auditSitemapAndHeaders({ origin }) {
  const base = origin.replace(/\/+$/, '');
  const smRes = await fetch(base + '/sitemap.xml', {
    redirect: 'manual',
    headers: { 'User-Agent': UA },
    signal: AbortSignal.timeout(10000),
  });
  const smXml = smRes.status === 200 ? await smRes.text() : '';
  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const lastmods = [...smXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  const uniqueLastmods = new Set(lastmods);

  return {
    sitemapUrl: base + '/sitemap.xml',
    directHttpStatus: smRes.status,
    hasRedirectHop: smRes.status >= 300 && smRes.status < 400,
    redirectLocation: smRes.headers.get('location'),
    urlCount: locs.length,
    lastmodCount: lastmods.length,
    distinctLastmodCohorts: uniqueLastmods.size,
    hstsPresent: Boolean(smRes.headers.get('strict-transport-security')),
    setCookieHeader: smRes.headers.get('set-cookie'),
  };
}

function sendJsonRpc(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (id === undefined) return;

  try {
    if (method === 'initialize') {
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'noir-seo-geo-mcp', version: '1.0.0' },
        },
      });
    } else if (method === 'tools/list') {
      sendJsonRpc({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const name = params?.name;
      const args = params?.arguments || {};
      let data;
      if (name === 'audit_entity_graph') data = await auditEntityGraph(args);
      else if (name === 'audit_geo_llms_readiness') data = await auditGeoReadiness(args);
      else if (name === 'audit_sitemap_and_headers') data = await auditSitemapAndHeaders(args);
      else throw new Error('Unknown tool: ' + name);

      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] },
      });
    } else {
      sendJsonRpc({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: 'Method not found: ' + method },
      });
    }
  } catch (err) {
    sendJsonRpc({
      jsonrpc: '2.0',
      id,
      result: {
        isError: true,
        content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
      },
    });
  }
});
