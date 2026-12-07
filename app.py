#!/usr/bin/env python3
"""HF ZeroGPU Space launcher for FlowBooks Online (Node/Express backend).

Python entrypoint (Gradio SDK Space): downloads the `hf-space` branch of
the public GitHub repo, makes sure Node.js is available (downloads a
standalone Node tarball if the image has none), installs backend deps,
registers a @spaces.GPU function call for ZeroGPU startup detection, then
execs `node server.js` from backend/ on port 7860. The Express server
serves the prebuilt frontend same-origin (see hf-space branch server.js).
Requires Space secrets: PG_URL (Postgres), JWT_SECRET, GEMINI_API_KEY (Aria).
"""
import os
import secrets
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
import zipfile
from pathlib import Path

REPO = "FlowBooks-Online"
BRANCH = "hf-space"
ZIP_URL = f"https://github.com/abdullah-alam-dev/{REPO}/archive/refs/heads/{BRANCH}.zip"
PORT = "7860"
NODE_URL = "https://nodejs.org/dist/v20.19.0/node-v20.19.0-linux-x64.tar.xz"


def app_root() -> Path:
    here = Path(__file__).resolve().parent
    if (here / "backend" / "server.js").is_file() and (here / "frontend" / "dist").is_dir():
        return here
    dest = Path(tempfile.mkdtemp(prefix="flowbooks-space-"))
    archive = dest / "repo.zip"
    print(f"[launcher] downloading {ZIP_URL}", flush=True)
    urllib.request.urlretrieve(ZIP_URL, archive)
    with zipfile.ZipFile(archive) as zf:
        zf.extractall(dest)
    return dest / f"{REPO}-{BRANCH}"


def ensure_node() -> str:
    node = shutil.which("node")
    if node:
        return node
    dest = Path(tempfile.mkdtemp(prefix="node-"))
    tarball = dest / "node.tar.xz"
    print(f"[launcher] node not found; downloading {NODE_URL}", flush=True)
    urllib.request.urlretrieve(NODE_URL, tarball)
    with tarfile.open(tarball) as tf:
        tf.extractall(dest)
    node_bin = dest / "node-v20.19.0-linux-x64" / "bin" / "node"
    os.environ["PATH"] = f"{node_bin.parent}:{os.environ.get('PATH', '')}"
    return str(node_bin)


def main() -> None:
    root = app_root()
    backend = root / "backend"
    node = ensure_node()

    env = os.environ
    env["PORT"] = PORT
    env.setdefault("NODE_ENV", "production")
    env.setdefault("JWT_EXP", "7d")
    if not env.get("JWT_SECRET"):
        env["JWT_SECRET"] = secrets.token_urlsafe(48)

    if not (backend / "node_modules").is_dir():
        npm = str(Path(node).parent / "npm")
        print("[launcher] installing backend dependencies (npm install)", flush=True)
        subprocess.check_call([npm, "install", "--omit=dev", "--no-audit", "--no-fund"],
                              cwd=backend, env=env)

    # ZeroGPU startup registration: define and call one GPU function.
    try:
        import spaces

        @spaces.GPU(duration=10)
        def _gpu_noop(text: str) -> str:
            return text

        print(f"[launcher] GPU registration call -> {_gpu_noop('ok')!r}", flush=True)
    except Exception as exc:  # never let registration kill the demo
        print(f"[launcher] GPU registration skipped: {exc!r}", flush=True)

    os.chdir(backend)
    cmd = [node, "server.js"]
    print(f"[launcher] starting FlowBooks: {' '.join(cmd)} (cwd={backend})", flush=True)
    os.execvpe(cmd[0], cmd, env)


if __name__ == "__main__":
    main()
