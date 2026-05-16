const { request } = require("../../utils/api");
const { getNewsFeedMock } = require("../../utils/mock");

function impactClassName(actionBias) {
  if (actionBias === "buy") {
    return "rise";
  }
  if (actionBias === "sell") {
    return "fall";
  }
  return "hold";
}

function decorateFeed(feed) {
  return (feed || []).map((item) => ({
    ...item,
    marketLabel: item.market === "okx" ? "BTC" : "A股"
  }));
}

Page({
  data: {
    filters: [
      { label: "全部", value: "all" },
      { label: "A股", value: "ashare" },
      { label: "BTC", value: "okx" }
    ],
    currentFilter: "all",
    feed: [],
    loading: false,
    demoMode: false,
    selectedImpact: null
  },

  onShow() {
    this.loadFeed(this.data.currentFilter);
  },

  async loadFeed(filterValue) {
    this.setData({ loading: true });
    try {
      const result = await request(`/news/feed?market=${filterValue}&limit=10`);
      const feed = decorateFeed(result.items || []);
      this.setData({
        feed,
        demoMode: false
      });
      if (feed.length) {
        this.analyzeItem({ currentTarget: { dataset: { index: 0 } } });
      }
    } catch (error) {
      const result = getNewsFeedMock();
      const feed = decorateFeed(
        (result.items || []).filter((item) => filterValue === "all" || item.market === filterValue)
      );
      this.setData({
        feed,
        demoMode: true
      });
      if (feed.length) {
        this.analyzeItem({ currentTarget: { dataset: { index: 0 } } });
      }
    } finally {
      this.setData({ loading: false });
    }
  },

  switchFilter(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({ currentFilter: value });
    this.loadFeed(value);
  },

  async analyzeItem(event) {
    const index = Number(event.currentTarget.dataset.index);
    const item = this.data.feed[index];
    if (!item) {
      return;
    }

    try {
      const impact = await request("/news/impact", {
        method: "POST",
        data: {
          symbol: item.symbol,
          market: item.market,
          title: item.title,
          text: item.summary
        }
      });
      this.setData({
        selectedImpact: {
          ...impact,
          actionClassName: impactClassName(impact.action_bias)
        }
      });
    } catch (error) {
      const score = Math.round((item.relevance_score || 0.7) * 100);
      this.setData({
        selectedImpact: {
          symbol: item.symbol,
          market: item.market,
          impact_score: score,
          level: score >= 75 ? "high" : "medium",
          action_bias: item.sentiment_score >= 0.2 ? "buy" : item.sentiment_score <= -0.2 ? "sell" : "hold",
          actionClassName: impactClassName(
            item.sentiment_score >= 0.2 ? "buy" : item.sentiment_score <= -0.2 ? "sell" : "hold"
          ),
          key_points: [
            "当前为离线模式，根据情绪与相关度估算。",
            "建议把这条新闻作为过滤条件，而不是直接下单理由。"
          ]
        }
      });
    }
  }
});
