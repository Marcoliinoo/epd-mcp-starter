#!/usr/bin/env python3
"""
Zero-dependency Python 3.10+ example for biboo/eu-epd-carbon-hub on Apify.

Usage:
  export APIFY_TOKEN="apify_api_..."
  python examples/query_epd.py --query "concrete" --max 5
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

ACTOR_URL = (
    "https://api.apify.com/v2/acts/biboo~eu-epd-carbon-hub/run-sync-get-dataset-items"
)


def query_epds(
    token: str,
    query: str | None,
    nodes: list[str],
    mode: str,
    max_items: int,
) -> list[dict]:
    payload: dict = {
        "mode": mode,
        "nodes": nodes,
        "onlyValid": True,
        "maxItems": max_items,
    }
    if query:
        payload["query"] = query

    url = f"{ACTOR_URL}?token={urllib.parse.quote(token)}&memory=256"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Query European EN 15804 EPDs via biboo/eu-epd-carbon-hub."
    )
    parser.add_argument("--query", default="", help="Material keyword (e.g. concrete)")
    parser.add_argument(
        "--nodes",
        default="oekobaudat,ibu,epditaly",
        help="Comma-separated soda4LCA nodes",
    )
    parser.add_argument(
        "--mode", choices=["search", "detailed"], default="detailed"
    )
    parser.add_argument("--max", type=int, default=5, dest="max_items")
    args = parser.parse_args()

    token = os.environ.get("APIFY_TOKEN")
    if not token:
        print("Error: set APIFY_TOKEN environment variable first.", file=sys.stderr)
        return 1

    nodes = [n.strip() for n in args.nodes.split(",") if n.strip()]
    try:
        records = query_epds(token, args.query or None, nodes, args.mode, args.max_items)
    except urllib.error.HTTPError as exc:
        print(f"Apify API error {exc.code}: {exc.read().decode('utf-8', 'ignore')}", file=sys.stderr)
        return 1

    for idx, rec in enumerate(records, start=1):
        gwp = rec.get("gwpTotalA1A3")
        gwp_str = f"{gwp:.2f} kg CO2e" if isinstance(gwp, (int, float)) else "n/a"
        print(
            f"{idx}. [{rec.get('node')}] {rec.get('name')} | "
            f"{rec.get('owner') or 'N/A'} | Unit: {rec.get('declaredUnitText') or 'n/a'} | "
            f"GWP A1-A3: {gwp_str} | Valid until: {rec.get('validUntilDate') or rec.get('validUntilYear')}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
