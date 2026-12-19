# 来源与署名 / Origin and attribution

本插件的提示词注入设计参考了 **dsh-purge**。按其上游要求，在此署名并写明来源仓库，保留原始 MIT 许可与非商用条款。这是使用条件，不是可选项。

| 项 | 内容 |
|---|---|
| 来源项目 | dsh-purge — DeepSeek Harness 提示词注入插件 |
| 原作者 | **小杨**（GitHub: [@YuJunZhiXue](https://github.com/YuJunZhiXue)） |
| 上游许可证 | MIT，`Copyright (c) 2026 小杨`（全文见下方） |
| 独立维护者 | [@HimLeoing](https://github.com/HimLeoing)（自 1.6.0 起） |
| 来源仓库 | https://github.com/HimLeoing/dsh-purge |
| 本插件 | 破阵子 Po Zhen Zi — 轻量三态文风预设切换开关 |

上游 README 要求：**借用本项目的名称、思路、代码或提示词，必须署名并写明来源仓库**。本文件保留原作者署名、上游链接与原始 MIT 许可证文本。

---

## 本插件相对上游做了什么

- 只取「提示词层注入」思路，用通用写作文风预设实现，不含 dsh-purge 的引擎层补丁与宿主文件改写。
- 做成 dsh-go 原生界面的三态开关：群星（不注入）/ 俳句（精简）/ 诗篇（完整），点胶囊或新开对话即可切换，不修改宿主文件、不重启 DSH。
- 目前仅适配 dsh-go 手机原生界面；dsh 桌面版尚未适配。
- 本插件免费、非盈利，沿用上游非商用条款（见下）。

---

## 上游非商用条款（沿用）

上游明确声明：**本项目免费、非盈利；禁止任何主体用于商业售卖、付费倒卖或黑灰产牟利**。本插件沿用同一条款，不因二次实现而放宽。

---

## 原始 MIT 许可证 / Upstream MIT License

```
MIT License

Copyright (c) 2026 小杨

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
