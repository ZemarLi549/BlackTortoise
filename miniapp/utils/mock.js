function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const marketOverview = {
  ashares: [
    { symbol: "SH000001", market: "ashare", name: "上证指数", last_price: 3388.42, change_pct: 0.68, volume: 518000000000, signal_bias: "hold" },
    { symbol: "SZ399006", market: "ashare", name: "创业板指", last_price: 2014.17, change_pct: 1.24, volume: 228000000000, signal_bias: "buy" },
    { symbol: "SH600519", market: "ashare", name: "贵州茅台", last_price: 1718.60, change_pct: 1.56, volume: 5860000000, signal_bias: "hold" },
    { symbol: "SZ300750", market: "ashare", name: "宁德时代", last_price: 225.37, change_pct: 2.18, volume: 16300000000, signal_bias: "buy" }
  ],
  crypto: [
    { symbol: "BTC-USDT", market: "okx", name: "比特币现货", last_price: 64280.0, change_pct: 2.74, volume: 4860, signal_bias: "buy" }
  ],
  focus: [
    "A股主看板块轮动与强势股延续，不追无量反抽。",
    "BTC 趋势仍强，但高波动区间必须压仓。",
    "新闻过滤优先拦截宏观冲击与突发利空。"
  ]
};

const signalBoard = {
  market: "all",
  strategy_name: "trend_vol_filter",
  items: [
    {
      symbol: "BTC-USDT",
      market: "okx",
      name: "比特币现货",
      action: "buy",
      confidence: 0.81,
      score: 77.6,
      strategy_name: "trend_vol_filter",
      risk_level: "high",
      stop_loss_pct: 3.9,
      take_profit_pct: 9.6,
      reasons: ["趋势结构仍在上行", "ETF 资金净流入延续", "已叠加波动率目标仓位约束"]
    },
    {
      symbol: "SH601138",
      market: "ashare",
      name: "工业富联",
      action: "buy",
      confidence: 0.78,
      score: 74.8,
      strategy_name: "trend_vol_filter",
      risk_level: "high",
      stop_loss_pct: 6.2,
      take_profit_pct: 13.0,
      reasons: ["算力板块强势", "机构关注度抬升", "新闻过滤后仍可执行"]
    },
    {
      symbol: "SZ300750",
      market: "ashare",
      name: "宁德时代",
      action: "buy",
      confidence: 0.74,
      score: 72.1,
      strategy_name: "trend_vol_filter",
      risk_level: "medium",
      stop_loss_pct: 5.6,
      take_profit_pct: 11.0,
      reasons: ["快慢线继续多头", "情绪得分偏正", "中等波动可控"]
    },
    {
      symbol: "SH600519",
      market: "ashare",
      name: "贵州茅台",
      action: "hold",
      confidence: 0.58,
      score: 61.2,
      strategy_name: "trend_vol_filter",
      risk_level: "medium",
      stop_loss_pct: 4.8,
      take_profit_pct: 8.5,
      reasons: ["消费回暖但趋势不算陡", "更适合回踩确认后跟随"]
    }
  ]
};

const newsFeed = {
  items: [
    {
      id: "news-1",
      source: "证券时报",
      title: "算力与半导体方向持续回暖，机构认为景气修复加速",
      summary: "资金回流科技主线，A 股高弹性板块再度活跃。",
      symbol: "SH601138",
      market: "ashare",
      sentiment_score: 0.42,
      relevance_score: 0.87,
      tags: ["A股", "算力", "半导体"],
      published_at: "09:18"
    },
    {
      id: "news-2",
      source: "华尔街见闻",
      title: "北向资金回流消费龙头，白酒板块情绪修复",
      summary: "消费权重获增持，贵州茅台再获资金关注。",
      symbol: "SH600519",
      market: "ashare",
      sentiment_score: 0.28,
      relevance_score: 0.71,
      tags: ["A股", "消费", "白酒"],
      published_at: "10:02"
    },
    {
      id: "news-3",
      source: "OKX Research",
      title: "ETF 资金净流入延续，比特币高位震荡但买盘仍强",
      summary: "链上活跃度与 ETF 资金同步走强，BTC 维持高位趋势结构。",
      symbol: "BTC-USDT",
      market: "okx",
      sentiment_score: 0.54,
      relevance_score: 0.93,
      tags: ["BTC", "ETF", "链上"],
      published_at: "11:26"
    }
  ]
};

const research = {
  selected_code: "trend_vol_filter",
  selected_name: "趋势动量 + 波动率目标仓位 + 新闻过滤",
  thesis: "V1 以稳健性优先，不追求单一回测收益峰值，先把跨市场可迁移与可解释性做扎实。",
  implementation_order: [
    "统一 A 股和 BTC 的信号评分结构",
    "用波动率约束仓位",
    "用新闻过滤减少假突破",
    "后续再上板块轮动增强"
  ],
  candidates: [
    {
      code: "trend_vol_filter",
      name: "趋势动量 + 波动率目标仓位 + 新闻过滤",
      fit_markets: ["ashare", "okx"],
      summary: "技术面定方向，仓位由波动率控制，新闻决定是否执行。",
      pros: ["跨市场适配度最高", "回撤更可控"],
      risks: ["震荡市噪声偏多", "新闻词典需要持续迭代"],
      evidence: "当前主策略。"
    },
    {
      code: "cross_momentum",
      name: "横截面动量",
      fit_markets: ["ashare"],
      summary: "在强势股池里做相对强弱筛选。",
      pros: ["选股感强"],
      risks: ["换手更高"],
      evidence: "适合 A 股增强。"
    }
  ]
};

const strategyPresets = {
  default_code: "trend_vol_filter",
  items: [
    {
      code: "trend_vol_filter",
      name: "趋势动量 + 波动率目标仓位 + 新闻过滤",
      fit_markets: ["ashare", "okx"],
      summary: "主策略，强调跨市场迁移和稳健风控。",
      trend_weight: 0.6,
      news_weight: 0.25,
      volatility_weight: 0.15,
      use_news_filter: true
    },
    {
      code: "cross_momentum",
      name: "强势股池横截面动量",
      fit_markets: ["ashare"],
      summary: "适合 A 股强势板块和强势股筛选。",
      trend_weight: 0.72,
      news_weight: 0.18,
      volatility_weight: 0.1,
      use_news_filter: true
    },
    {
      code: "mean_reversion",
      name: "高波动均值回归防守",
      fit_markets: ["ashare", "okx"],
      summary: "只适合震荡修复，不适合趋势追涨。",
      trend_weight: 0.35,
      news_weight: 0.2,
      volatility_weight: 0.45,
      use_news_filter: false
    }
  ]
};

const parsedArticle = {
  title: "比特币趋势继续，ETF 资金回流",
  author: "量化星球",
  source_url: "https://mp.weixin.qq.com/s/example",
  excerpt: "比特币走势继续走强，BTC-USDT 突破后量能配合，适合趋势策略跟踪。",
  matched_symbols: ["BTC-USDT"],
  tags: ["趋势", "ETF", "BTC"],
  sentiment_hint: "positive"
};

const sampleBacktest = {
  strategy_code: "trend_vol_filter",
  symbol: "BTC-USDT",
  market: "okx",
  annual_return: 0.274,
  max_drawdown: 0.219,
  sharpe: 1.46,
  win_rate: 0.54,
  trades: 46,
  notes: "BTC 趋势延续性更强，但必须压缩高波动时段仓位。"
};

const customStrategyPreview = {
  strategy_name: "user_combo",
  market: "all",
  summary: [
    "自定义策略适合做二次过滤，不建议直接替代预置主策略。",
    "当前权重偏趋势优先，适合顺势环境。"
  ],
  items: signalBoard.items.slice(0, 3)
};

function getMarketOverviewMock() {
  return clone(marketOverview);
}

function getSignalBoardMock() {
  return clone(signalBoard);
}

function getNewsFeedMock() {
  return clone(newsFeed);
}

function getStrategyResearchMock() {
  return clone(research);
}

function getParsedArticleMock() {
  return clone(parsedArticle);
}

function getSampleBacktestMock() {
  return clone(sampleBacktest);
}

function getStrategyPresetsMock() {
  return clone(strategyPresets);
}

function getCustomStrategyPreviewMock() {
  return clone(customStrategyPreview);
}

module.exports = {
  getMarketOverviewMock,
  getSignalBoardMock,
  getNewsFeedMock,
  getStrategyResearchMock,
  getParsedArticleMock,
  getSampleBacktestMock,
  getStrategyPresetsMock,
  getCustomStrategyPreviewMock
};
