# 玄武盘量化学习资料包（Go 后端方向）

本目录用于集中学习 A 股与 OKX/BTC 的量化策略研究资料，并为 Go 后端实现做准备。

## 目录结构

- `papers_digest.md`：核心论文与官方文档摘要（已筛选）
- `strategy_shortlist.md`：可优先落地的高收益候选策略
- `go_backend_blueprint.md`：Go 后端实现蓝图（接口、模块、数据流）
- `sources.csv`：资料索引（标题/市场/策略类型/链接）
- `crawler/`：Go 版资料抓取器（把 URL 列表抓成本地文本）

## 使用方式

1. 先阅读 `papers_digest.md` 和 `strategy_shortlist.md`，确定第一批策略。
2. 在 `crawler/urls.txt` 填入待抓取链接，每行一个。
3. 运行 Go 抓取器：

```bash
cd research/quant_materials_go/crawler
go run .
```

抓取结果会输出到 `crawler/output/`。

## 说明

- 这里的“高回测收益”来自论文样本期结果，不等于未来必然高收益。
- 上线前必须加入交易成本、滑点、冲击成本和风控约束再复核。
