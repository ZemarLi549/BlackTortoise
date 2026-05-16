const envMap = {
  dev: "http://127.0.0.1:18000/api/v1",
  test: "https://test.example.com/api/v1",
  prod: "https://api.example.com/api/v1",
};

const CUSTOM_API_KEY = "BT_API_BASE_URL";

function getCustomBaseUrl() {
  try {
    return wx.getStorageSync(CUSTOM_API_KEY) || "";
  } catch (error) {
    return "";
  }
}

function getBaseUrl() {
  const custom = getCustomBaseUrl();
  if (custom) {
    return custom;
  }

  const accountInfo = wx.getAccountInfoSync ? wx.getAccountInfoSync() : null;
  const envVersion = accountInfo?.miniProgram?.envVersion || "develop";

  if (envVersion === "trial") {
    return envMap.test;
  }
  if (envVersion === "release") {
    return envMap.prod;
  }
  return envMap.dev;
}

function setCustomBaseUrl(url) {
  const normalized = (url || "").trim().replace(/\/+$/, "");
  wx.setStorageSync(CUSTOM_API_KEY, normalized);
}

function clearCustomBaseUrl() {
  wx.removeStorageSync(CUSTOM_API_KEY);
}

module.exports = {
  CUSTOM_API_KEY,
  envMap,
  clearCustomBaseUrl,
  getBaseUrl,
  getCustomBaseUrl,
  setCustomBaseUrl,
};
