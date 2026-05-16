const { request } = require("../../utils/api");
const { clearCustomBaseUrl, getBaseUrl, getCustomBaseUrl, setCustomBaseUrl } = require("../../utils/config");
const { getMarketOverviewMock, getSignalBoardMock, getStrategyResearchMock } = require("../../utils/mock");

function actionClassName(action) {
  if (action === "buy") {
    return "rise";
  }
  if (action === "sell") {
    return "fall";
  }
  return "hold";
}

function decorateOverview(overview) {
  if (!overview) {
    return overview;
  }

  const mapItems = (items) =>
    (items || []).map((item) => ({
      ...item,
      changeClassName: item.change_pct >= 0 ? "rise" : "fall"
    }));

  return {
    ...overview,
    ashares: mapItems(overview.ashares),
    crypto: mapItems(overview.crypto)
  };
}

Page({
  data: {
    quote: "以玄武为盘，以风报势，给玩家一个真正能落地的研判台。",
    apiBaseUrl: "",
    overview: null,
    hotSignals: [],
    research: null,
    loading: false,
    demoMode: false,
    errorMessage: ""
  },

  onLoad() {
    this.setData({
      apiBaseUrl: getCustomBaseUrl() || getBaseUrl()
    });
    this.loadDashboard();
  },

  async loadDashboard() {
    this.setData({ loading: true, errorMessage: "" });
    try {
      const [overview, signals, research] = await Promise.all([
        request("/market/overview"),
        request("/signals/board?market=all&limit=4"),
        request("/research/strategies")
      ]);
      this.setData({
        overview: decorateOverview(overview),
        research,
        hotSignals: (signals.items || []).map((item) => ({
          ...item,
          actionClassName: actionClassName(item.action)
        })),
        demoMode: false
      });
    } catch (error) {
      const overview = getMarketOverviewMock();
      const signals = getSignalBoardMock();
      const research = getStrategyResearchMock();
      this.setData({
        overview: decorateOverview(overview),
        research,
        hotSignals: (signals.items || []).slice(0, 4).map((item) => ({
          ...item,
          actionClassName: actionClassName(item.action)
        })),
        demoMode: true,
        errorMessage: "后端不可达，当前展示离线演示数据。"
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onApiBaseUrlInput(event) {
    this.setData({ apiBaseUrl: event.detail.value });
  },

  saveApiBaseUrl() {
    const url = (this.data.apiBaseUrl || "").trim();
    if (!url) {
      wx.showToast({ title: "接口地址不能为空", icon: "none" });
      return;
    }
    setCustomBaseUrl(url);
    wx.showToast({ title: "接口地址已保存", icon: "none" });
    this.loadDashboard();
  },

  resetApiBaseUrl() {
    clearCustomBaseUrl();
    this.setData({ apiBaseUrl: getBaseUrl() });
    wx.showToast({ title: "已恢复默认地址", icon: "none" });
    this.loadDashboard();
  },

  openSignals() {
    wx.switchTab({ url: "/pages/signals/signals" });
  },

  openNews() {
    wx.switchTab({ url: "/pages/news/news" });
  },

  openStrategy() {
    wx.switchTab({ url: "/pages/strategy/strategy" });
  }
});
