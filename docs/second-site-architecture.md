# The second site: one engine, two companies

The office runs as two sites from one codebase:

| | tech office | stockbroker site |
|---|---|---|
| public | `office.duddev.my.id` | `stocks.duddev.my.id` |
| port | 9012 | 9013 |
| root | `/home/opencode/virtual-office` | `/home/stocks/virtual-office` |
| state | `state/` in the root | `/home/stocks/state` |
| profile | none (a plain office) | `site.json` |
| roster | the engine's tech roles | 17 stockbroker roles in 9 departments |

## The split: code is shared, identity is data

The engine is the same code in both sites. What differs is the **site profile**
— a file in the office root that the engine reads at startup.

```json
{
  "name": "Virtual Stockbroker Company",
  "kind": "company",
  "trade": "AI-powered trading and investment research across equities, futures, FX and digital assets",
  "people": {
    "orch": { "name": "Executive Office Lead", "title": "Lead Orchestrator", "department": "Executive Office" },
    "da":   { "name": "Quantitative Research", "title": "Quantitative Analyst", "department": "Investment Research" }
  }
}
```

The profile may rename a person and seat them in a department. It may **not**
change what a role *is*: the matrix role, the phases it may work and its
capacity stay the engine's, because those drive phase eligibility, the gates
and token accounting. A site that needs a different capability adds a role to
the engine's roster; the profile only says what this company's people are
called and where they sit.

## Site identity travels through the vocabulary

The engine publishes `site` (name, kind, trade), `departments` and a
`department` per role in `/api/agency/vocabulary`. The console reads them from
there — it has no hardcoded list of rooms, phases or roles.

## The floor plan follows the site's shape

A company site is laid out by **department**: the room is the department and
the phase is the work done inside it. A site without departments (the tech
office) keeps the delivery-phase floor plan: the room is the phase.

The roster panel in the office view is the readable twin of the 3D rooms, and
both come from the same grouping, so they cannot disagree.

`window.officeStatus()` exposes the layout (`department` or `phase`), the
room labels and who is seated in each. That is the surface a browser check
asserts on.

## Syncing code to a site

```sh
./deploy/sync-site.sh /home/opencode/virtual-office /home/stocks/virtual-office
```

The script copies the engine and leaves the site's own files alone:
`site.json`, `docs/`, `prompt/`, `state/`. A plain `rsync -a` overwrites the
site's documents with the tech office's — that has already destroyed one
document (`docs/agency-requirements.md`) and was caught and restored.

## What is *not* shared

The stockbroker company runs the tech office's **AI and model usage rules** —
same router, same provider policy, same token accounting — because those are
the office's platform, not the company's business. The company's *identity and
specialisation* are its own: its name, its trade, its people, its departments
and its board.
