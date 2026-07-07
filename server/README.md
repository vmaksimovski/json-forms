# Flow server

The Python side that directs the UI. A flow is a YAML file in `flows/`; the server compiles
it to a JSON Schema + UI schema that the frontend renders generically.

## Run

```bash
uv run uvicorn app:app --reload --port 8000
```

- `GET /flows` — list available flows
- `GET /flows/{id}` — the compiled flow (dataSchema + uiSchema + rjsfUiSchema)

## Add a new flow

1. Drop a new `flows/<name>.yaml` (copy an existing one).
2. Refresh the browser.

That's the whole change — no Python, no React, as long as the field `type`s already exist.

## Regenerate the frontend's offline fallback

```bash
uv run --with pyyaml python flow_compiler.py > ../src/server-driven/flows.generated.json
```
