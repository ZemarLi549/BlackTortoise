const { request } = require("../../utils/api");
const { getMockDiff } = require("../../utils/mock");

Page({
  data: {
    repoPath: "",
    path: "",
    staged: false,
    demoMode: false,
    patch: "",
    tooLarge: false,
    loading: false,
    errorMessage: "",
  },

  onLoad(options) {
    const repoPath = decodeURIComponent(options.repoPath || "");
    const path = decodeURIComponent(options.path || "");
    const staged = options.staged === "1";
    this.setData({ repoPath, path, staged });
    this.loadDiff();
  },

  async loadDiff() {
    const { repoPath, path, staged } = this.data;
    if (!repoPath || !path) {
      this.setData({ errorMessage: "缺少 diff 参数。" });
      return;
    }

    this.setData({ loading: true, errorMessage: "" });
    if (repoPath.startsWith("demo://")) {
      this.setData({
        demoMode: true,
        patch: getMockDiff(repoPath, path),
        tooLarge: false,
        errorMessage: "",
        loading: false,
      });
      return;
    }

    try {
      const result = await request(
        `/git/diff?repo_path=${encodeURIComponent(repoPath)}&path=${encodeURIComponent(path)}&staged=${staged}`
      );
      this.setData({
        demoMode: false,
        patch: result.patch || "",
        tooLarge: !!result.too_large,
      });
    } catch (error) {
      this.setData({ errorMessage: "获取 diff 失败。" });
    } finally {
      this.setData({ loading: false });
    }
  },
});
