"""Build the redistributable patch ZIP with just our class and assets."""
from pathlib import Path
import argparse, hashlib, os, subprocess, tempfile, zipfile
from patch import ROOT, ENTRY, CLASS_SHA

name = "wooden-waystones-1.20.4-16.0.5-patch.zip"
files = [
    "patch.py", "使用说明.txt", "patch.cmd",
    "assets/waystones/models/block/wooden_waystone_top.json",
    "assets/waystones/models/block/wooden_waystone_bottom.json",
    "assets/waystones/models/item/waystone.json",
    "assets/waystones/textures/block/wooden_waystone.png",
    "assets/waystones/textures/item/wooden_warp_stone.png",
    "data/waystones/recipes/wooden_warp_stone.json",
    "data/waystones/recipes/waystone.json",
]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--javac", default="javac")
    for arg in ("minecraft", "loader", "balm"):
        parser.add_argument("--" + arg, required=True, type=Path)
    args = parser.parse_args()
    cp = os.pathsep.join(str(p.resolve(strict=True)) for p in (args.minecraft, args.loader, args.balm))
    target = ROOT / "dist" / name
    target.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as d:
        temp = Path(d)
        subprocess.run([args.javac, "-encoding", "UTF-8", "--release", "17", "-proc:none",
                        "-cp", cp, "-d", str(temp), str(ROOT / "src" / ENTRY.replace(".class", ".java"))], check=True)
        bytecode = (temp / ENTRY).read_bytes()
        if hashlib.sha256(bytecode).hexdigest() != CLASS_SHA:
            raise SystemExit("Class differs from the tested build. Use the tested JDK or review changes before updating CLASS_SHA.")
        data = {n: (ROOT / n).read_bytes().replace(b"\r\n", b"\n") if not n.endswith(".png")
                else (ROOT / n).read_bytes() for n in files}
        data["patch.cmd"] = data["patch.cmd"].replace(b"\n", b"\r\n")
        data["classes/" + ENTRY] = bytecode
        with zipfile.ZipFile(temp / name, "w") as z:
            for filename, content in data.items():
                info = zipfile.ZipInfo(filename)
                info.create_system = 0
                z.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=8)
        with zipfile.ZipFile(temp / name) as z:
            if z.testzip() or set(z.namelist()) != set(data):
                raise SystemExit("ZIP validation failed")
        (temp / name).replace(target)
    print(target.name, hashlib.sha256(target.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
