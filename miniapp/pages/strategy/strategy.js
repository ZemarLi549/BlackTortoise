const { request } = require("../../utils/api");
const {
  getCustomStrategyPreviewMock,
  getParsedArticleMock,
  getSampleBacktestMock,
  getSignalBoardMock,
  getStrategyPresetsMock,
  getStrategyResearchMock
} = require("../../utils/mock");

function decorateResearch(research) {
  if (!research) {
    return research;
  }

  return {
    ...research,
    candidates: (research.candidates || []).map((item) => ({
      ...item,
      fitMarketsText: (item.fit_markets || []).join(" / ")
    }))
  };
}

function decorateParseResult(parseResult) {
  if (!parseResult) {
    return parseResult;
  }

  return {
    ...parseResult,
    symbolsText: (parseResult.matched_symbols || []).join(" / ") || "未识别"
  };
}

function actionClassName(action) {
  if (action === "buy") {
    return "rise";
  }
  if (action === "sell") {
    return "fall";
  }
  return "hold";
}

function decorateSignals(items) {
  return (items || []).map((item) => ({
    ...item,
    actionClassName: actionClassName(item.action)
  }));
}

function backtestTarget(strategyCode) {
  if (strategyCode === "cross_momentum") {
    return { symbol: "SH600519", market: "ashare" };
  }
  return { symbol: "BTC-USDT", market: "okx" };
}

Page({
  data: {
    research: null,
    presets: [],
    selectedPresetCode: "trend_vol_filter",
    presetSignals: [],
    backtest: null,
    customForm: {
      name: "user_combo",
      market: "all",
      limit: 3,
      trendWeight: "0.60",
      newsWeight: "0.25",
      volatilityWeight: "0.15",
      useNewsFilter: true
    },
    customPreview: null,
    articleText: "比特币走势继续走强，BTC-USDT 突破后量能配合，适合趋势策略跟踪，注意波动率抬升后的仓位控制。",
    parseResult: null,
    loading: false,
    demoMode: false
  },

  onShow() {
    this.loadResearch();
  },

  async loadResearch() {
    this.setData({ loading: true });
    try {
      const [research, presets, presetBoard, backtest] = await Promise.all([
        request("/research/strategies"),
        request("/research/strategy-presets"),
        request("/signals/board?market=all&strategy_code=trend_vol_filter&limit=4"),
        request("/strategy/backtest", {
          method: "POST",
          data: {
            strategy_code: "trend_vol_filter",
            symbol: "BTC-USDT",
            market: "okx",
            start_date: "2025-01-01",
            end_date: "2026-01-01"
          }
        })
      ]);
      this.setData({
        research: decorateResearch(research),
        presets: presets.items || [],
        selectedPresetCode: presets.default_code || "trend_vol_filter",
        presetSignals: decorateSignals(presetBoard.items || []),
        backtest,
        demoMode: false
      });
    } catch (error) {
      const presetMock = getStrategyPresetsMock();
      this.setData({
        research: decorateResearch(getStrategyResearchMock()),
        presets: presetMock.items || [],
        selectedPresetCode: presetMock.default_code || "trend_vol_filter",
        presetSignals: decorateSignals(getSignalBoardMock().items || []),
        backtest: getSampleBacktestMock(),
        demoMode: true
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onArticleInput(event) {
    this.setData({ articleText: event.detail.value });
  },

  async selectPreset(event) {
    const code = event.currentTarget.dataset.code;
    if (!code || code === this.data.selectedPresetCode) {
      return;
    }

    this.setData({ loading: true, selectedPresetCode: code });
    try {
      const target = backtestTarget(code);
      const [presetBoard, backtest] = await Promise.all([
        request(`/signals/board?market=all&strategy_code=${code}&limit=4`),
        request("/strategy/backtest", {
          method: "POST",
          data: {
            strategy_code: code,
            symbol: target.symbol,
            market: target.market,
            start_date: "2025-01-01",
            end_date: "2026-01-01"
          }
        })
      ]);
      this.setData({
        presetSignals: decorateSignals(presetBoard.items || []),
        backtest,
        demoMode: false
      });
    } catch (error) {
      const mockSignals = getSignalBoardMock().items || [];
      this.setData({
        presetSignals: decorateSignals(mockSignals),
        backtest: getSampleBacktestMock(),
        demoMode: true
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onCustomInput(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({
      [`customForm.${field}`]: event.detail.value
    });
  },

  onToggleNewsFilter() {
    this.setData({
      "customForm.useNewsFilter": !this.data.customForm.useNewsFilter
    });
  },

  selectCustomMarket(event) {
    const market = event.currentTarget.dataset.market;
    this.setData({
      "customForm.market": market
    });
  },

  async runCustomPreview() {
    const form = this.data.customForm;
    const payload = {
      name: (form.name || "user_combo").trim() || "user_combo",
      market: form.market,
      limit: Number(form.limit || 3),
      trend_weight: Number(form.trendWeight || 0.6),
      news_weight: Number(form.newsWeight || 0.25),
      volatility_weight: Number(form.volatilityWeight || 0.15),
      use_news_filter: !!form.useNewsFilter
    };

    this.setData({ loading: true });
    try {
      const result = await request("/research/strategy/custom-preview", {
        method: "POST",
        data: payload
      });
      this.setData({
        customPreview: {
          ...result,
          items: decorateSignals(result.items || [])
        },
        demoMode: false
      });
    } catch (error) {
      const result = getCustomStrategyPreviewMock();
      this.setData({
        customPreview: {
          ...result,
          items: decorateSignals(result.items || [])
        },
        demoMode: true
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async parseArticle() {
    const text = (this.data.articleText || "").trim();
    if (!text) {
      wx.showToast({ title: "先贴一段文章", icon: "none" });
      return;
    }

    try {
      const parseResult = await request("/research/wechat/parse", {
        method: "POST",
        data: {
          title: "手动粘贴文章",
          author: "待识别",
          text
        }
      });
      this.setData({ parseResult: decorateParseResult(parseResult) });
    } catch (error) {
      this.setData({ parseResult: decorateParseResult(getParsedArticleMock()) });
    }
  }
});
