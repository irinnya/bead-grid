---
name: bead-grid
description: Convert an image to a numbered fuse bead PNG chart and CSV shopping list locally. 生成拼豆图纸与用量表。
---

Use Node.js 24. Run npm install in the skill folder if sharp is missing.
In a fresh output folder run node "<skill-folder>/beads.mjs" "<image>" 32 using absolute paths.
Replace 32 with the requested width (1–128). Append a palette JSON path when supplied.
Return pattern.png and pattern.csv. Explain that automatic codes are local labels.
