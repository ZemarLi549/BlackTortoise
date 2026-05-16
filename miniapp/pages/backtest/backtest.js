const { request } = require("../../utils/api");

const fallbackResults = [
  {
    title: "BTC 趋势跟随",
    symbol: "BTC-USDT",
    annualReturn: "24.8%",
    maxDrawdown: "11.2%",
    sharpe: "1.46",
    notes: "适合趋势明确阶段，震荡市需减仓。",
  },
  {
    title: "茅台均线策略",
    symbol: "SH600519",
    annualReturn: "18.3%",
    maxDrawdown: "8.7%",
    sharpe: "1.28",
    notes: "回撤较小，适合稳健组合。",
  },
];

Page({
  data: {
    loading: false,
    demoMode: false,
    errorMessage: "",
    results: fallbackResults,
  },

  onLoad() {
    this.loadBacktests();
  },

  async loadBacktests() {
    this.setData({ loading: true, errorMessage: "" });
    try {
      const [btc, stock] = await Promise.all([
        request("/strategy/backtest", {
          method: "POST",
          data: {
            strategy_name: "ma_cross",
            symbol: "BTC-USDT",
            start_date: "2025-01-01",
            end_date: "2026-01-01",
          },
        }),
        request("/strategy/backtest", {
          method: "POST",
          data: {
            strategy_name: "ma_cross",
            symbol: "SH600519",
            start_date: "2025-01-01",
            end_date: "2026-01-01",
          },
        }),
      ]);

      this.setData({
        demoMode: false,
        results: [
          {
            title: "BTC 趋势跟随",
            symbol: btc.symbol,
            annualReturn: `${btc.annual_return}%`,
            maxDrawdown: `${btc.max_drawdown}%`,
            sharpe: `${btc.sharpe}`,
            notes: btc.notes,
          },
          {
            title: "茅台均线策略",
            symbol: stock.symbol,
            annualReturn: `${stock.annual_return}%`,
            maxDrawdown: `${stock.max_drawdown}%`,
            sharpe: `${stock.sharpe}`,
            notes: stock.notes,
          },
        ],
      });
    } catch (error) {
      this.setData({
        demoMode: true,
        results: fallbackResults,
        errorMessage: "后端未连接，当前展示演示回测结果。",
      });
    } finally {
      this.setData({ loading: false });
    }
  },
});
