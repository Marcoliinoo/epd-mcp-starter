# EU Construction EPD & Embodied Carbon — MCP & n8n Starter Kit

[![Apify Actor](https://img.shields.io/badge/Apify%20Store-biboo%2Feu--epd--carbon--hub-00A8E8?logo=apify)](https://apify.com/biboo/eu-epd-carbon-hub)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![EN 15804+A2](https://img.shields.io/badge/Standard-EN%2015804%2BA2%20%2F%20%2BA1-blue)](#)

Ready-to-use **Model Context Protocol (MCP)** configs, **n8n** expiry-monitoring workflow, and zero-dependency **Node.js 24 / Python** examples for querying **18,500+ official European construction Environmental Product Declarations (EPDs)** via the [`biboo/eu-epd-carbon-hub`](https://apify.com/biboo/eu-epd-carbon-hub) Apify Actor.

Query **ÖKOBAUDAT** (BMWSB/BBSR Germany), **IBU Data** (Pan-EU), and **EPDItaly** through one unified, normalized JSON schema — built for **Scope 3 carbon accounting**, **LCA / BIM workflows**, **CSRD / EU CPR / EPBD compliance**, and **AI agents**.

---

## What You Get in This Repo

| Path | What It Does |
|---|---|
| [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) | Connect Claude Desktop directly to `biboo/eu-epd-carbon-hub` via Apify MCP |
| [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) | Connect Cursor / Antigravity / VS Code MCP clients via `https://mcp.apify.com/?tools=biboo/eu-epd-carbon-hub` |
| [`workflows/n8n-epd-expiry-monitor.json`](./workflows/n8n-epd-expiry-monitor.json) | Importable n8n workflow: weekly monitor for EPDs expiring within 90 days |
| [`examples/bom-carbon-calculator.mjs`](./examples/bom-carbon-calculator.mjs) | Zero-dependency Node.js 24 script that calculates `A1–A3` embodied carbon (`kg CO2e`) for a material list (includes offline `--demo` mode) |
| [`examples/query_epd.py`](./examples/query_epd.py) | Zero-dependency Python 3.10+ script querying live GWP values |
| [`examples/sample-output.json`](./examples/sample-output.json) | Real verified EN 15804+A2 output records from ÖKOBAUDAT, IBU Data, and EPDItaly |

---

## 1. Connect to Claude Desktop, Cursor, or Any MCP Client (2 Minutes)

### Option A — Hosted Apify MCP Server (OAuth — Cursor, Antigravity, or Claude Desktop Connectors UI)
- **Cursor / Antigravity / remote-URL MCP clients** (`mcp/cursor_mcp.json`):
```json
{
  "mcpServers": {
    "eu-epd-carbon-hub": {
      "url": "https://mcp.apify.com/?tools=biboo/eu-epd-carbon-hub"
    }
  }
}
```
- **Claude Desktop (Remote OAuth):** open **Settings → Connectors → Add custom connector** and paste `https://mcp.apify.com/?tools=biboo/eu-epd-carbon-hub`. *(Do not put a raw `"url"` inside `claude_desktop_config.json`; use Option B below for config-file setup.)*

### Option B — Local `stdio` MCP Server (`claude_desktop_config.json` — API Token)
Works reliably in `claude_desktop_config.json` (see [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json)):
```json
{
  "mcpServers": {
    "eu-epd-carbon-hub": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "biboo/eu-epd-carbon-hub"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### Example Prompts for Your AI Agent
- *"Find 5 valid EN 15804+A2 EPDs for concrete in Germany or Italy using `eu-epd-carbon-hub` in `detailed` mode and compare their `gwpTotalA1A3` per declared unit."*
- *"Check EPDItaly and IBU for valid cable or insulation EPDs expiring in the next 180 days."*
- *"Run `eu-epd-carbon-hub` in `search` mode for 'mineral wool' across `oekobaudat` and `ibu`, then fetch full `detailed` GWP A1–A3 and Module D values for the top 3."*

---

## 2. Run the Embodied Carbon Calculator (Node.js 24 — Zero Dependencies)

Try it immediately **offline** using verified real outputs:

```bash
node examples/bom-carbon-calculator.mjs --demo
```

Or run **live** against the Apify Actor (`biboo/eu-epd-carbon-hub`):

```bash
export APIFY_TOKEN="apify_api_..."
node examples/bom-carbon-calculator.mjs --query "concrete" --nodes "oekobaudat,epditaly" --max 5
```

### Python (Zero Dependencies)

```bash
export APIFY_TOKEN="apify_api_..."
python examples/query_epd.py --query "insulation" --max 5
```

---

## 3. Import the n8n Weekly EPD Expiry Monitor

1. Open your n8n workspace → **Workflows → Import from File**.
2. Select [`workflows/n8n-epd-expiry-monitor.json`](./workflows/n8n-epd-expiry-monitor.json).
3. Set your `APIFY_TOKEN` environment variable (or Bearer Header Auth credential) in the HTTP Request node.
4. Connect the final node to Slack, Email, Microsoft Teams, or Notion to alert your ESG/procurement team whenever a supplier's EPD expires within 90 days.

---

## Real Normalized Output Schema (`EN 15804+A2`)

Unlike raw 100 KB nested ILCD+EPD XML/JSON trees, `biboo/eu-epd-carbon-hub` returns flat, LLM- and BI-ready records (~1.5 KB):

```json
{
  "mode": "detailed",
  "node": "oekobaudat",
  "name": "'LinCrete' Glass-Fibre Reinforced Concrete - GFRC-Platten",
  "geo": "RER",
  "en15804Standard": "EN 15804+A2",
  "owner": "Lindner Group",
  "regNo": "EPD-LIN-20250235-CBA1-EN",
  "validUntilDate": "2030-12-31",
  "isExpired": false,
  "daysUntilExpiry": 1462,
  "declaredUnitText": "1000 kg",
  "gwpUnit": "kg CO2e",
  "gwpTotalA1A3": 847.351015,
  "gwpFossilA1A3": 933.522267,
  "gwpBiogenicA1A3": -86.388935,
  "gwpLulucA1A3": 0.217683,
  "gwpTotalC1C4": 18.279044,
  "gwpTotalD": 25.127037,
  "portalUrl": "https://www.oekobaudat.de/OEKOBAU.DAT/datasetdetail/process.xhtml?uuid=c54c16f6-4295-4749-bff0-ba7ed4bc9117&version=00.01.000"
}
```

---

## Pricing & Compliance

- **Transparent Pay-Per-Event pricing** on [Apify Store](https://apify.com/biboo/eu-epd-carbon-hub): `$0.01` actor start (never charged on empty/failed runs) + `$0.002` per `search` summary or `$0.005` per full `detailed` LCA record.
- **GDPR / Zero-PII Compliant:** 100% public, unauthenticated official `soda4LCA` Open Data nodes (`oekobaudat.de`, `ibudata.lca-data.com`, `node.epditaly.it`). Corporate entities and technical environmental metrics only — zero personal data of natural persons.

## License

MIT — see [LICENSE](./LICENSE).
