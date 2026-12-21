"""Offline patch for a user-supplied copy of Waystones 16.0.5, Fabric 1.20.4."""
from pathlib import Path
import argparse, hashlib, json, shutil, sys, tempfile, zipfile

ROOT = Path(__file__).resolve().parent
ENTRY = "local/woodenwaystone/WoodenWaystone.class"
CLASS_SHA = "383ee1080a946f30c32ace777fcc2a0c00a0075b331fd8bc3a327d8239647bc5"
ACCEPTED = {
    "cfa07ca6783e7d14b6c5190882e6b046f1bea76afcdd151b7c4c55e26bffb129",  # Modrinth PLcsWEIi
    "f2ca9fda9724f0ee88f0bd28f126438be4a10675758b758ee14d779f60a5cb60",  # migration marker
}
OUTPUT = "waystones-fabric-1.20.4-16.0.5-wood.jar"


def pack(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def modifications(base, bytecode):
    def read(name):
        return json.loads(base.read(name).decode("utf-8-sig"))

    def resource(name):
        return json.loads((ROOT / name).read_text(encoding="utf-8"))

    assets = "assets/waystones/"
    models = assets + "models/"
    item = models + "item/waystone.json"
    block = assets + "blockstates/waystone.json"
    core = "waystones:wooden_warp_stone"
    meta = read("fabric.mod.json")
    meta["entrypoints"]["main"].append("local.woodenwaystone.WoodenWaystone")
    change = {"fabric.mod.json": pack(meta), ENTRY: bytecode}

    states = read(block)
    for state in states["variants"].values():
        state["model"] = state["model"].replace(":block/waystone_", ":block/wooden_waystone_")
    change[block] = pack(states)
    for half in ("top", "bottom"):
        name = models + "block/wooden_waystone_" + half + ".json"
        change[name] = pack(resource(name))
    for name in ("block/wooden_waystone.png", "item/wooden_warp_stone.png"):
        path = assets + "textures/" + name
        change[path] = (ROOT / path).read_bytes()
    change[models + "item/wooden_warp_stone.json"] = pack({
        "parent": "minecraft:item/generated", "textures": {"layer0": "waystones:item/wooden_warp_stone"}
    })

    # Keep the original parent for all other stone variants, extracted locally.
    change[models + "item/stone_waystone_base.json"] = base.read(item)
    model = resource(item)
    model["display"] = read(item)["display"]
    change[item] = pack(model)
    for name in base.namelist():
        if name.startswith(models + "item/") and name.endswith(".json"):
            other = read(name)
            if other.get("parent") == "waystones:item/waystone":
                other["parent"] = "waystones:item/stone_waystone_base"
                change[name] = pack(other)
    for locale, title, component in [
        ("zh_cn", "传送木碑", "传送核心"), ("zh_tw", "傳送木碑", "傳送核心"),
        ("en_us", "Wooden Waystone", "Warp Core"),
    ]:
        name = assets + "lang/" + locale + ".json"
        lang = read(name)
        lang["block.waystones.waystone"] = title
        lang["item.waystones.wooden_warp_stone"] = component
        change[name] = pack(lang)
    for name in ("wooden_warp_stone", "waystone"):
        path = "data/waystones/recipes/" + name + ".json"
        change[path] = pack(resource(path))
    for name, trigger in (("wooden_warp_stone", "minecraft:ender_pearl"), ("waystone", core)):
        rid = "waystones:" + name
        criteria = {
            "has_the_recipe": {"conditions": {"recipe": rid}, "trigger": "minecraft:recipe_unlocked"},
            "has_material": {"conditions": {"items": [{"items": [trigger]}]}, "trigger": "minecraft:inventory_changed"},
        }
        change["data/waystones/advancements/recipes/decorations/" + name + ".json"] = pack({
            "parent": "minecraft:recipes/root", "criteria": criteria, "requirements": [list(criteria)],
            "rewards": {"recipes": [rid]},
        })
    return change


def patch(original, target):
    if target.exists() or target.is_symlink():
        raise ValueError("输出文件已存在，请先移走或指定另一个 -o 文件名。")
    if hashlib.sha256(original.read_bytes()).hexdigest() not in ACCEPTED:
        raise ValueError("文件校验不匹配。请使用官方 Fabric 1.20.4 的 Waystones 16.0.5 原版。")
    bytecode_path = ROOT / "classes" / ENTRY
    if not bytecode_path.is_file():
        raise ValueError("请先解压 dist 下的补丁 ZIP，再运行解压目录中的 patch.py。")
    bytecode = bytecode_path.read_bytes()
    if hashlib.sha256(bytecode).hexdigest() != CLASS_SHA:
        raise ValueError("补丁类文件校验不匹配，请重新解压。")
    with zipfile.ZipFile(original) as base, tempfile.TemporaryDirectory(dir=target.parent) as temp:
        pending = Path(temp) / "new.jar"
        changes = modifications(base, bytecode)
        names = base.namelist() + [n for n in changes if n not in base.namelist()]
        with zipfile.ZipFile(pending, "w") as out:
            for name in names:
                raw = changes[name] if name in changes else base.read(name)
                info = zipfile.ZipInfo(name, (2026, 12, 21, 14, 39, 8))
                info.create_system = 0
                if name.endswith("/"):
                    info.external_attr = (0o40775 << 16) | 0x10
                out.writestr(info, raw, compress_type=zipfile.ZIP_DEFLATED, compresslevel=8)
        with zipfile.ZipFile(pending) as built:
            if built.testzip() or len(names) != len(set(names)) or built.namelist() != names:
                raise ValueError("生成文件未通过 ZIP 结构校验。")
            for name in names:
                if built.read(name) != (changes[name] if name in changes else base.read(name)):
                    raise ValueError("内容校验失败 " + name)
                if name in changes and name.endswith(".json"):
                    json.loads(built.read(name))
        with target.open("xb") as dst, pending.open("rb") as src:
            shutil.copyfileobj(src, dst)
    print("已生成非官方修改版", target)
    print("SHA-256", hashlib.sha256(target.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path, help="Waystones Fabric 1.20.4 16.0.5 原包")
    parser.add_argument("-o", "--output", type=Path, default=ROOT / OUTPUT)
    args = parser.parse_args()
    try:
        patch(args.original, args.output)
    except (OSError, ValueError, zipfile.BadZipFile, KeyError) as exc:
        sys.exit("未完成 • " + str(exc))
