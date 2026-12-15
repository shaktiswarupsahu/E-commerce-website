"""
FastAPI reverse proxy that forwards /api requests to the Node/Express backend
running on port 8002. This wrapper exists because supervisor is pre-configured
to run uvicorn on port 8001. Express runs as a managed child process.
"""
import os
import atexit
import signal
import subprocess
import time
from pathlib import Path

import httpx
from fastapi import FastAPI, Request, Response
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

NODE_PORT = int(os.environ.get("NODE_PORT", "8002"))
NODE_URL = f"http://127.0.0.1:{NODE_PORT}"

_node_proc = None


def _start_node():
    global _node_proc
    if _node_proc is not None and _node_proc.poll() is None:
        return
    env = os.environ.copy()
    env["PORT"] = str(NODE_PORT)
    _node_proc = subprocess.Popen(
        ["node", "index.js"],
        cwd=str(ROOT_DIR),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.STDOUT,
        preexec_fn=os.setsid,
    )
    # wait until node port is ready (max ~15s)
    for _ in range(150):
        try:
            with httpx.Client(timeout=0.5) as c:
                c.get(f"{NODE_URL}/api/health")
            return
        except Exception:
            time.sleep(0.1)


def _stop_node():
    global _node_proc
    if _node_proc and _node_proc.poll() is None:
        try:
            os.killpg(os.getpgid(_node_proc.pid), signal.SIGTERM)
        except Exception:
            pass


atexit.register(_stop_node)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _startup():
    _start_node()


@app.on_event("shutdown")
async def _shutdown():
    _stop_node()


@app.api_route(
    "/{path:path}",
    methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"],
)
async def proxy(path: str, request: Request):
    _start_node()
    target = f"{NODE_URL}/{path}"
    body = await request.body()
    headers = {k: v for k, v in request.headers.items() if k.lower() not in ("host", "content-length")}
    async with httpx.AsyncClient(timeout=60.0) as client:
        r = await client.request(
            request.method,
            target,
            content=body,
            headers=headers,
            params=request.query_params,
        )
    resp_headers = {
        k: v for k, v in r.headers.items()
        if k.lower() not in ("content-encoding", "transfer-encoding", "content-length", "connection")
    }
    return Response(content=r.content, status_code=r.status_code, headers=resp_headers)
