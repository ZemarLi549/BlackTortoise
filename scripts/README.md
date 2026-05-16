# Scripts

## 目录说明

- `collectors/wechat_collector.py`：公众号文章采集（URL 池模式）。
- `pipelines/ingest_articles.py`：文章标准化后写入 PostgreSQL。
- `research/run_backtest_stub.py`：策略研究与回测流程占位脚本。

## 使用顺序

1. 准备 URL 列表文件（UTF-8，每行一个链接）。
2. 执行采集脚本产出 JSONL。
3. 执行入库脚本写入 PostgreSQL。
4. 执行回测脚本生成策略评分样例。
