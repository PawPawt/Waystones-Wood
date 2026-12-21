# 传送木碑 · Waystones Wood

为 Minecraft Java **1.20.4 Fabric** 的 Waystones 16.0.5 制作的非官方本地补丁。普通传送石碑换成两格高的木碑，加入传送核心、木质配方、物品模型和贴图。原有传送点沿用原方块 ID，其他石材变体保留原来的外观。

**[下载木碑补丁 ZIP](https://github.com/PawPawt/Waystones-Wood/raw/refs/heads/main/dist/wooden-waystones-1.20.4-16.0.5-patch.zip)**　[官方 Waystones 16.0.5](https://modrinth.com/mod/waystones/version/PLcsWEIi)　[3D 模型](preview/wooden-waystone.glb)　[校验值](SHA256SUMS)

![传送木碑游戏内四个方向的外观](preview/in-game.png)

## 安装

1. 准备 Python 3.9 或更高版本。下载上面的补丁 ZIP 和对应的官方原版 JAR，完整解压补丁。下载仓库源码时，请另外解压 `dist` 里的补丁 ZIP。
2. Windows 用户可将原版 JAR 拖到解压目录里的 `patch.cmd` 上。也可以在解压目录运行下面的命令。程序在本地核对文件版本，保留原文件，已有同名输出时会停止。
3. 完全退出游戏并备份存档。将生成的 `waystones-fabric-1.20.4-16.0.5-wood.jar` 放进 `mods`，移走该目录的旧 Waystones，只保留一份。保留对应的 [Balm](https://modrinth.com/mod/balm) 和 [Fabric API](https://modrinth.com/mod/fabric-api)。请勿将补丁 ZIP 放进 `mods`。

```shell
python patch.py "waystones-fabric-1.20.4-16.0.5.jar"
```

想旋转查看模型，可以[下载离线预览页](https://github.com/PawPawt/Waystones-Wood/raw/refs/heads/main/preview/viewer.html)后在浏览器打开。若浏览器显示源码，使用「另存为」保存为 `viewer.html`，或下载仓库 ZIP 后双击 `preview/viewer.html`。

## 两步合成

![传送核心和传送木碑的工作台配方](preview/recipes.png)

| 工作台配方 | 上排 | 中排 | 下排 |
| --- | --- | --- | --- |
| 传送核心 | 木板 · 末影珍珠 · 木板 | 末影珍珠 · 原木 · 末影珍珠 | 木板 · 末影珍珠 · 木板 |
| 传送木碑 | 空 · 木板 · 空 | 木板 · 传送核心 · 木板 | 原木 · 原木 · 原木 |

一座木碑合计需要 **4 颗末影珍珠、7 块木板和 4 根原木**。木板按 `minecraft:planks` 匹配，原木按 `minecraft:logs` 匹配，可以混用不同木材。原版 1.20.4 的竹板可用于木板格，竹块不能替代原木。不同木材做出的木碑外观相同。

## 源码与验证

- [物品注册](src/local/woodenwaystone/WoodenWaystone.java) · [模型及纹理](assets/waystones/) · [配方](data/waystones/recipes/) · [补丁代码](patch.py)
- 用 JDK 21.0.7、Python 3 和本机的 Minecraft 1.20.4 intermediary 客户端、Fabric Loader 与 Balm 9.0.9 可重建补丁。运行下方命令后到 `dist` 取 ZIP。构建器会核对 Java 类的 SHA-256，编译器版本差异可能使校验失败。
- 早期单人测试验证了木碑放置、激活、命名、双向传送及配方匹配。配方测试包含 880 个有效组合、50 个应拒绝的组合和 11 个基准组合。未验证所有多人服务器环境。客户端和服务端应使用相同版本。

```shell
python build.py --minecraft "client-intermediary.jar" --loader "fabric-loader-0.20.1.jar" --balm "balm-fabric-1.20.4-9.0.9.jar"
```

## 原作与使用范围

Waystones 由 BlayTheNinth / Twelve Iterations 制作。此项目为非官方修改，与原作者无隶属关系。仓库只提供木碑新增内容和本地转换工具。请从官方渠道获取原模组，勿公开转载原包或本地生成的修改版 JAR。详见[原作者的分发说明](https://mods.twelveiterations.com/permissions)。
