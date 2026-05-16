# Go 后端蓝图（玄武盘）

## 1. 技术栈建议

- Web: `gin` 或 `fiber`
- DB: `gorm` + PostgreSQL
- Cache: `go-redis`
- MQ: `sarama`（Kafka）
- Scheduler: `robfig/cron`
- Quant math: `gonum`

## 2. 服务拆分

1. `collector-service`
   - 抓取公众号文章 URL 池与公开新闻
   - 输出到 Kafka: `news.raw`

2. `factor-service`
   - 计算趋势、动量、波动、carry、情绪
   - 输出到 Kafka: `factor.snapshot`

3. `signal-service`
   - 读取因子并产生买卖信号
   - 写入 Redis 与 PostgreSQL

4. `api-gateway`
   - 提供小程序接口：行情、信号、新闻影响、回测结果

## 3. API 草案（Go 实现）

- `GET /api/v1/health`
- `GET /api/v1/market/snapshot`
- `GET /api/v1/signals/latest`
- `POST /api/v1/news/impact`
- `POST /api/v1/strategy/backtest`

## 4. 数据表建议

- `market_candles`
- `news_articles`
- `news_impacts`
- `trading_signals`
- `strategy_backtests`

## 5. 开发顺序

1. 先实现 `api-gateway + signal-service`（最短闭环）。
2. 再接 `collector-service` 和 Kafka 消费。
3. 最后上回测任务与策略排行榜。
