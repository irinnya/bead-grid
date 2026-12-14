# Bead Grid · 拼豆图纸

Make a numbered fuse bead chart and shopping list locally with Node.js 24. No API key or image upload required.

离线生成拼豆图纸和用量清单。安装 Node.js 24，在项目目录运行以下命令。

![Pixel cat](cat.png)
![Numbered chart](cat-grid.png)

```sh
npm install
node beads.mjs cat.png 12 palette.json
```

See the [sample counts](cat-counts.csv). The command replaces **pattern.png** and **pattern.csv** in the current directory. Save previous results before running again.

换成自己的图片，省略色表即可自动配色。每次运行会覆盖当前目录的 pattern.png 和 pattern.csv。

```sh
node beads.mjs photo.jpg 32
```

- Width defaults to 32 beads. The image keeps its proportions within the requested width and 128 rows. Pixels below 50% opacity are blank. White counts as a bead.
- Automatic mode uses up to 16 colors. P1, P2, etc. are local labels, not manufacturer codes.
- For real bead codes supply a [JSON palette](palette.json) as the last argument. Map 1–6 letters, digits or underscores to #RRGGBB values. Each cell uses the nearest RGB color.

默认宽 32 颗，宽高上限各 128 颗，保持比例。半透明度以下留空，白色会计入用量。自动配色最多 16 色，P 开头的编号仅供本图使用。要匹配品牌色号，请参照示例色表填入自己的色号和颜色值。示例配色为自定义颜色。

MIT License
