# Contributing

Contributions that keep the catalog accurate and reproducible are welcome.

## Data format

Edit `data/tools.json`. Every tool must include:

| Field | Rule |
|---|---|
| `rank` | Contiguous catalog order starting at `1` |
| `name` | Product name |
| `url` | Direct HTTPS product URL without tracking parameters |
| `description` | Plain text, factual, and at most 300 characters |
| `category` | One of the repository's eight broad categories |
| `added_on` | ISO date in `YYYY-MM-DD` format |
| `free_tier` | `true` only when a free tier is explicitly verified; otherwise `null` |

Sponsored placements must not be added as organic launches. Do not infer that a
tool is paid-only when its free tier is unverified.

## Updating the catalog

1. Read the selected launch directory from newest to oldest.
2. Exclude sponsored or advertisement cards.
3. Verify each listing's added date and assign one broad repository category.
4. Keep rows in newest-first catalog order.
5. Generate and validate the repository:

```bash
npm run build
npm test
```

Pull requests should explain any added or corrected records.
