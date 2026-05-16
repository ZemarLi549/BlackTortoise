# BlackTortoise

BlackTortoise 是一个面向微信小程序的炒股分析助手，服务对象是 A 股和 OKX BTC 交易用户。V1 重点提供四类能力：

1. 市场总览：大盘、核心标的、BTC 风向
2. 信号榜单：选股、选币、风险级别、止损建议
3. 新闻冲击：快讯和公众号文章对标的的情绪与影响评分
4. 策略研究：优选策略、回测指标、开发优先级
5. 策略使用：预置策略直选股/选币，自定义参数策略预览

## 当前结论
第一阶段不做“大而全”的策略超市，先聚焦一个主策略组合：

`趋势动量 + 波动率目标仓位 + 新闻过滤`

这是当前最适合同时覆盖 A 股和 BTC 的方案，兼顾可解释性、扩展性和回撤控制。

## 目录

```text
backend/                FastAPI 后端
miniapp/                微信小程序前端
docs/                   研究与架构文档
quant_research_pack/    参考项目与策略学习资料
codex.md                当前开发约束
产品需求.md              产品边界与用户价值
项目架构.md              系统架构说明
开发文档.md              本地开发与调试说明
```

## 本地启动

后端：

```bash
cd backend
python -m pip install -e .[dev]
python -m uvicorn app.main:app --reload --port 18000
```

小程序：

1. 使用微信开发者工具导入 `miniapp/`
2. 默认请求地址为 `http://127.0.0.1:18000/api/v1`
3. 若后端未启动，小程序会自动回退到离线演示数据

## 后端接口
1. `GET /api/v1/health`
2. `GET /api/v1/market/overview`
3. `GET /api/v1/market/snapshot`
4. `GET /api/v1/signals/board`
5. `GET /api/v1/signals/latest`
6. `GET /api/v1/news/feed`
7. `POST /api/v1/news/impact`
8. `GET /api/v1/research/strategies`
9. `GET /api/v1/research/strategy-presets`
10. `POST /api/v1/research/strategy/custom-preview`
11. `POST /api/v1/research/wechat/parse`
12. `POST /api/v1/strategy/backtest`

## 文档
1. [策略研究](./docs/STRATEGY_RESEARCH.md)
2. [数据采集](./docs/DATA_COLLECTION.md)
3. [系统架构](./docs/ARCHITECTURE.md)
