"""Run the local classroom edition or a checkout of the source tree."""

import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
ENV = ROOT / ".venv"
PYTHON = ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
PORT = int(os.environ.get("SANDBOX_PORT", "8000"))
URL = f"http://127.0.0.1:{PORT}"


def prepare():
    ui = ROOT / "frontend"
    if not (ui / "dist/index.html").is_file():
        npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
        if not npm:
            sys.exit(
                "Versi kode sumber perlu Node.js 24. Pasang dari https://nodejs.org/ atau gunakan paket Sandbox-ML-Windows.zip."
            )
        print("Menyiapkan tampilan aplikasi...", flush=True)
        subprocess.run([npm, "ci", "--no-audit", "--no-fund"], cwd=ui, check=True)
        subprocess.run([npm, "run", "build"], cwd=ui, check=True)

    requirements = ROOT / "backend/requirements.txt"
    marker = ENV / ".sandbox-deps"
    digest = hashlib.sha256(requirements.read_bytes()).hexdigest()
    if not PYTHON.exists():
        print("Menyiapkan Python untuk Sandbox ML...", flush=True)
        subprocess.run([sys.executable, "-m", "venv", str(ENV)], check=True)
    if not marker.exists() or marker.read_text() != digest:
        print("Memasang pustaka Python. Pastikan internet terhubung.", flush=True)
        subprocess.run(
            [
                str(PYTHON),
                "-m",
                "pip",
                "install",
                "--disable-pip-version-check",
                "-r",
                str(requirements),
            ],
            check=True,
        )
        marker.write_text(digest)


def running():
    try:
        with urllib.request.urlopen(URL + "/api/library", timeout=1) as response:
            return b'"labs"' in response.read(512)
    except OSError:
        return False


def open_browser():
    for _ in range(90):
        if running():
            if not os.environ.get("SANDBOX_NO_BROWSER"):
                webbrowser.open(URL)
            return
        time.sleep(0.5)


def main():
    os.chdir(ROOT)
    if running():
        print("Sandbox ML sudah berjalan di", URL)
        open_browser()
        return
    prepare()
    print(
        f"Buka {URL} jika browser belum terbuka. Tekan Ctrl+C untuk berhenti.",
        flush=True,
    )
    threading.Thread(target=open_browser, daemon=True).start()
    return subprocess.call(
        [
            str(PYTHON),
            "-m",
            "uvicorn",
            "backend.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(PORT),
        ]
    )


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        pass
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(
            f"Gagal menyiapkan aplikasi. Periksa koneksi internet dan instalasi Python 3.15.\n{error}"
        )
