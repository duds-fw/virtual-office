# The second site: one engine, two companies

The office runs as two sites from one codebase:

| | tech office | stockbroker site |
|---|---|---|
| public | `office.duddev.my.id` | `stocks.duddev.my.id` |
| port | 9012 | 9013 |
| root | `/home/opencode/virtual-office` | `/home/stocks/virtual-office` |
| state | `state/` in the root | `/home/stocks/state` |
| profile | none (a plain office) | `site.json` |
| roster | the office's 17 tech capabilities | 21 capabilities in 9 departments |

## The split: code is shared, identity is data

The engine is the same code in both sites. What differs is the **site profile**
— a file in the office root that the engine reads at startup.

```json
{
  "name": "Virtual Stockbroker Company",
  "kind": "company",
  "trade": "AI-powered trading and investment research across equities, futures, FX and digital assets",
  "departments": ["Executive Office", "Portfolio Management", "Trading & Execution"],
  "people": {
    "orch":   { "name": "Executive Office Lead", "title": "Lead Orchestrator", "department": "Executive Office" },
    "trader": { "name": "Execution Trader",      "title": "Trading Desk",     "department": "Trading & Execution" },
    "bdc":    { "name": "Broker-Dealer Compliance", "title": "Regulatory Compliance", "department": "Compliance & Governance" }
  }
}
```

## Capabilities are the engine's; staffing is the company's

`agency.js` holds a **catalogue of capabilities** — what a role *is*:

| field | owner | why it cannot be the site's |
|---|---|---|
| `matrixRole` | engine | names the role in gates, escalation and the vocabulary |
| `phases` | engine | decides phase eligibility and task routing |
| `capacityHours` | engine | decides what the role may be loaded with |
| `subagent` | engine | decides which agent does the work |
| `name`, `title` | site | who this company calls the person |
| `department` | site | where the person sits |
| which capabilities are staffed | site | who this company hires |

The profile's `people` map is therefore **membership plus identity**: a key
means "this company staffs this capability", and the value says what the
person is called and which department they sit in. A capability nobody
staffs is not on the board, in the console or in the site's guidelines — the
tech office has no trader, and the stockbroker company has no UI/UX designer
under a trading name.

The roster is assembled **in the catalogue's order**, so a site cannot change
which role a task routes to by reordering its own file. The company's org
chart order is its own: `departments` lists the departments in the order the
company puts them.

The engine refuses a profile that cannot work, at load, with a message that
says what is wrong:

- a capability id the engine does not have;
- two staffed roles sharing a matrix role;
- a phase no staffed role may work;
- a gate with no staffed approver (the deployment gate would deadlock);
- no staffed role that may accept work;
- a company site with a person in no department, or a declared department
  nobody sits in.

## Site identity travels through the vocabulary

The engine publishes `site` (name, kind, trade), `departments` and a
`department` per role in `/api/agency/vocabulary`. The console reads them from
there — it has no hardcoded list of rooms, phases or roles. The tick prompt's
role matrix is built from the same roster, so the office server never offers
a role the running company does not staff.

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
