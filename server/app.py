"""FastAPI server that 'directs the UI'. It serves compiled flows; the frontend renders them.

Run:  uv run uvicorn app:app --reload --port 8000
Flows are recompiled per request, so editing a YAML + refreshing the browser ships a change.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from flow_compiler import load_all

app = FastAPI(title="Fraud SDUI flow server")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/flows")
def list_flows():
    flows = load_all()
    return [{"id": f["id"], "title": f["title"]} for f in flows.values()]


@app.get("/flows/{flow_id}")
def get_flow(flow_id: str):
    flows = load_all()
    if flow_id not in flows:
        raise HTTPException(status_code=404, detail="unknown flow")
    return flows[flow_id]
