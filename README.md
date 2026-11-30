# 灵动三擎 · 新手训练营

一个面向**零基础第三方**的交互式学习网站：用 8 节课、互动测验、配置器、波动刹车计算器和情景决策，把「灵动三擎」多资产策略从理念带到可执行 SOP。

> ⚠️ 本站内容来自历史回测与策略研究，仅用于学习，**不构成投资建议**。

## 在线访问

**https://graywingbug-beep.github.io/lingdong-sanqing/**

仓库：https://github.com/graywingbug-beep/lingdong-sanqing

Release（手册 / 模板 / 操作卡 / 资料包）：https://github.com/graywingbug-beep/lingdong-sanqing/releases/tag/v1.1.0

![预览](docs/preview.png)

## 本地打开

方式一（推荐，避免浏览器本地文件限制）：

```bash
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

方式二：直接双击 `index.html`（部分浏览器对下载/剪贴板有限制）。

## 课程结构

| 课 | 内容 | 互动 |
|----|------|------|
| 第 0 课 | 为什么不能只押一个市场 | 全押 vs 三擎对比 |
| 第 1 课 | 三个引擎 + 一个缓冲 | 配对游戏、翻转卡片 |
| 第 2 课 | 钱怎么分：60/20/15/5 | 配置器（滑块 + 约束提示） |
| 第 3 课 | 约束与口径：为什么不是 9% | Scope A/B/C 切换 |
| 第 4 课 | 每天/每周/每月 SOP | 每日检查清单（本地保存） |
| 第 5 课 | 波动刹车 | 刹车计算器 |
| 第 6 课 | 通达信 / 富途 | 公式一键复制 |
| 第 7 课 | 风控与心态 | 情景决策 |
| 结业测验 | 10 题，≥8 分通过 | 徽章系统（本地保存） |
| 小词典 | 12 个名词 | 搜索 |
| 资料下载 | 手册 PDF/PPT/MD、Excel 模板、**美股腿 A4 操作卡**、资料包 | — |

## 更新日志\n\n- **v1.1（2026-11-30）**：第 6 课新增「美股腿 MA200 + 2% 缓冲」操作卡（含在线判断器与 A4 PDF），手册第 5 章、PPT 第 11 页同步。\n\n## 数据口径（B v2）

- 配置：60% ETF 轮动组合 + 20% 黄金 + 15% 美股 + 5% 现金；
- 回测：2016-2026 **6.06%/年、最大回撤 −8.14%**；2018+ 6.5%；2022+ 8.1%；
- 口径：**0 息**（闲置资金买国债但不计息）、**Scope A**（单只 10% 只约束 ETF 轮动组合内 ETF）、含约束（总黄金/QDII ≤30%、单日 ≤1% 成交额、1500 万账户）；
- rf=1.8% Sharpe 0.80；rf=0 为 1.14；bootstrap 5% 分位 CAGR 3.25%、回撤 −14.42%；
- 若合规要求全持仓单只 ≤10%：4.3%–4.7%；账户单只 10%：约 3.3%。

## 项目结构

```
.
├── index.html                 # 单页应用
├── assets/css/style.css
├── assets/js/data.js          # 课程/测验/词典数据
├── assets/js/app.js           # 交互逻辑
├── release/                   # 可下载资料（手册、模板、资料包）
├── .github/workflows/pages.yml# GitHub Pages 自动部署
├── .nojekyll
└── README.md
```

## 部署（GitHub Pages）

推送到 `main` 后，Actions 会自动把根目录发布到 Pages。首次使用需在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 资料与 Release

`release/` 内含：

- `灵动三擎_操作手册.pdf`
- `灵动三擎_操作手册.pptx`
- `灵动三擎_操作手册.md`
- `波动刹车模板.xlsx`
- `美股腿操作卡_A4.pdf`（MA200 + 2% 缓冲，一页打印）\n- `灵动三擎_资料包.zip`（手册 + 模板 + 操作卡 + 网站源码）

GitHub Release 同步上传这些附件。

## 开发

纯静态，无构建步骤、无外部依赖。改 `assets/js/data.js` 即可更新课程与题目；改 `style.css` 调整主题。

## License

MIT（代码与文档）；历史数据与策略研究内容仅供学习。
