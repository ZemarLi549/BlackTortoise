# 量化资料摘要（A股 + BTC/OKX）

## 1) 核心论文/文档（已筛选）

1. Time Series Momentum（跨资产动量基石）  
链接：<https://www.sciencedirect.com/science/article/pii/S0304405X11002613>  
要点：提出时间序列动量框架，是趋势跟随类策略的重要理论基础，适合作为 A 股和 BTC 的统一底层模型参考。

2. The Missing Link in the Return Continuation Puzzle（中国市场动量）  
链接：<https://www.sciencedirect.com/science/article/abs/pii/S0378426625000044>  
要点：研究中国市场的收益延续特征。摘要信息显示样本中可得到较高月度净收益（约 1%+ 量级），对 A 股策略有直接参考价值。

3. Dynamic Cryptocurrency Carry Trade（加密货币高收益候选）  
链接：<https://www.mdpi.com/1911-8074/17/10/462>  
要点：论文报告动态加密 carry 策略在样本期可达到较高年化收益（文中披露约 43.4%）并有正 Sharpe，适合纳入 BTC 候选池。

4. The Common Risk Factors in Cryptocurrency（加密因子框架）  
链接：<https://www.nber.org/papers/w22358>  
要点：给出加密市场常见风险因子，对构建“多因子选币”与风险归因很有帮助。

5. Liquidation Risk and Returns in Cryptocurrency（杠杆与清算风险）  
链接：<https://www.nber.org/papers/w30511>  
要点：说明清算风险与收益的关系，适合用于“信号过滤 + 降杠杆”风控模块。

6. 101 Formulaic Alphas（可程序化因子库）  
链接：<https://arxiv.org/abs/1601.00991>  
要点：提供大量可编码因子公式，便于快速扩展 A 股与币圈的特征工程。

7. OKX API v5 官方文档（实盘与数据接入）  
链接：<https://www.okx.com/docs-v5/en/>  
要点：用于获取 BTC 行情、K 线、成交与后续交易接口，是 OKX 侧唯一权威实现依据。

8. Tushare Pro 文档（A 股数据接入）  
链接：<https://tushare.pro/document/2>  
要点：A 股基础数据常用接口，适合日线/财务/因子初版开发。

9. AkShare 文档（A 股数据备选）  
链接：<https://akshare.akfamily.xyz/>  
要点：开源数据接口生态较全，适合作为开发阶段的数据补充源。

## 2) 学习优先级建议

1. 先做“趋势 + 风控”：Time Series Momentum + 清算风险过滤。  
2. 再做“高收益候选”：Dynamic Crypto Carry（重点在 BTC）。  
3. 最后做“多因子增强”：101 Alphas + 中国市场动量特征。

## 3) 高收益策略的正确使用方式

- 不直接追求样本内最高收益，要先看稳健性（滚动窗口、参数扰动、交易成本后收益）。  
- BTC 与 A 股要分市场建模：交易时段、波动结构、制度约束完全不同。  
- 先离线回测，再模拟盘，再小资金真实验证。
