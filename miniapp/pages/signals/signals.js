const { request } = require("../../utils/api");
const { getSignalBoardMock } = require("../../utils/mock");

function decorateAction(action) {
  if (action === "buy") {
    return { label: "可出手", className: "rise" };
  }
  if (action === "sell") {
    return { label: "先减仓", className: "fall" };
  }
  return { label: "先观察", className: "hold" };
}

Page({
  data: {
    filters: [
      { label: "全市场", value: "all" },
      { label: "A股", value: "ashare" },
      { label: "BTC", value: "okx" }
    ],
    currentFilter: "all",
    signals: [],
    loading: false,
    demoMode: false
  },

  onShow() {
    this.loadSignals(this.data.currentFilter);
  },

  async loadSignals(filterValue) {
    this.setData({ loading: true });
    try {
      const result = await request(`/signals/board?market=${filterValue}&limit=12`);
      this.setData({
        signals: (result.items || []).map((item) => {
          const action = decorateAction(item.action);
          return {
            ...item,
            actionLabel: action.label,
            actionClassName: action.className
          };
        }),
        demoMode: false
      });
    } catch (error) {
      const result = getSignalBoardMock();
      const filtered = (result.items || []).filter((item) => filterValue === "all" || item.market === filterValue);
      this.setData({
        signals: filtered.map((item) => {
          const action = decorateAction(item.action);
          return {
            ...item,
            actionLabel: action.label,
            actionClassName: action.className
          };
        }),
        demoMode: true
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  switchFilter(event) {
    const value = event.currentTarget.dataset.value;
    this.setData({ currentFilter: value });
    this.loadSignals(value);
  }
});
