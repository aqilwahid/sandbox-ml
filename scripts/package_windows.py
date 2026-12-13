"""Package the built classroom UI without local data or development tools."""

from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dist = root / "frontend/dist"
if not (dist / "index.html").exists():
    raise SystemExit("Jalankan npm --prefix frontend run build terlebih dahulu.")

files = [
    "START.bat",
    "start_lab.py",
    "MULAI.txt",
    "LICENSE",
    "backend/__init__.py",
    "backend/engine.py",
    "backend/main.py",
    "backend/registry.py",
    "backend/sulutgo.py",
    "backend/bank.csv",
    "backend/requirements.txt",
    "docs/DATASET_FORMATS.md",
]
with ZipFile(root / "Sandbox-ML-Windows.zip", "w", ZIP_DEFLATED) as package:
    for name in files:
        package.write(root / name, name)
    for asset in dist.rglob("*"):
        if asset.is_file():
            package.write(asset, asset.relative_to(root))
    for module in (
        "react",
        "react-dom",
        "scheduler",
        "lucide-react",
        "idb-keyval",
        "@fontsource-variable/dm-sans",
    ):
        folder = root / "frontend/node_modules" / module
        package.write(next(folder.glob("LICEN?E")), f"licenses/{folder.name}.txt")
