const { request } = require("../../utils/api");
const { getMockRepo } = require("../../utils/mock");

Page({
  data: {
    repoPath: "",
    repoName: "",
    demoMode: false,
    loading: false,
    errorMessage: "",
    status: null,
    branches: [],
    commits: [],
    files: [],
  },

  onLoad(options) {
    const repoPath = decodeURIComponent(options.path || "");
    const parts = repoPath.split(/[\\/]/);
    const repoName = parts[parts.length - 1] || repoPath;
    this.setData({ repoPath, repoName });
    this.refreshAll();
  },

  async refreshAll() {
    const { repoPath } = this.data;
    if (!repoPath) {
      this.setData({ errorMessage: "缺少仓库路径参数。" });
      return;
    }

    this.setData({ loading: true, errorMessage: "" });
    if (repoPath.startsWith("demo://")) {
      this.loadMockRepo(repoPath);
      return;
    }

    try {
      const [status, branchRes, logRes] = await Promise.all([
        request(`/git/status?repo_path=${encodeURIComponent(repoPath)}`),
        request(`/git/branches?repo_path=${encodeURIComponent(repoPath)}`),
        request(`/git/log?repo_path=${encodeURIComponent(repoPath)}&limit=25`),
      ]);

      this.setData({
        demoMode: false,
        status,
        branches: branchRes.branches || [],
        commits: logRes.commits || [],
        files: this.normalizeFiles(status.files || []),
      });
    } catch (error) {
      this.setData({
        errorMessage: "拉取仓库信息失败，请确认仓库路径和后端服务。",
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async pullLatest() {
    const { repoPath } = this.data;
    if (repoPath.startsWith("demo://")) {
      wx.showToast({ title: "演示模式：pull 已跳过", icon: "none" });
      return;
    }
    this.setData({ loading: true });
    try {
      const result = await request("/git/pull", {
        method: "POST",
        data: { repo_path: repoPath, rebase: false },
      });
      wx.showToast({ title: result.message || "pull 完成", icon: "none" });
      await this.refreshAll();
    } catch (error) {
      wx.showToast({ title: "pull 失败", icon: "none" });
      this.setData({ loading: false });
    }
  },

  async checkoutBranch(event) {
    const branch = event.currentTarget.dataset.branch;
    const isCurrent = event.currentTarget.dataset.current;
    if (!branch || isCurrent) {
      return;
    }

    const { repoPath } = this.data;
    if (repoPath.startsWith("demo://")) {
      this.switchMockBranch(branch);
      return;
    }
    this.setData({ loading: true });
    try {
      const result = await request("/git/checkout", {
        method: "POST",
        data: { repo_path: repoPath, branch },
      });
      wx.showToast({ title: result.message || "切换成功", icon: "none" });
      await this.refreshAll();
    } catch (error) {
      wx.showToast({ title: "切换分支失败", icon: "none" });
      this.setData({ loading: false });
    }
  },

  normalizeFiles(files) {
    return files.map((item) => {
      const code = item.code || "  ";
      const x = code[0];
      const y = code[1];
      const staged = x !== " " && !(x === "?" && y === "?");
      return {
        ...item,
        staged,
      };
    });
  },

  openDiff(event) {
    const path = event.currentTarget.dataset.path;
    const staged = event.currentTarget.dataset.staged;
    const { repoPath } = this.data;
    if (!path || !repoPath) {
      return;
    }
    wx.navigateTo({
      url:
        `/pages/diff/diff?repoPath=${encodeURIComponent(repoPath)}` +
        `&path=${encodeURIComponent(path)}&staged=${staged ? "1" : "0"}`,
    });
  },

  loadMockRepo(repoPath) {
    const repo = getMockRepo(repoPath);
    if (!repo) {
      this.setData({
        demoMode: true,
        loading: false,
        errorMessage: "演示仓库不存在。",
      });
      return;
    }

    this.setData({
      demoMode: true,
      loading: false,
      errorMessage: "当前为离线演示数据。",
      status: repo.status,
      branches: repo.branches || [],
      commits: repo.commits || [],
      files: this.normalizeFiles((repo.status && repo.status.files) || []),
    });
  },

  switchMockBranch(branch) {
    const { repoPath, branches, status } = this.data;
    const nextBranches = branches.map((item) => ({
      ...item,
      is_current: item.name === branch,
    }));
    const nextStatus = {
      ...status,
      current_branch: branch,
    };
    const repo = getMockRepo(repoPath);
    const matched = repo && (repo.branches || []).find((item) => item.name === branch);
    if (matched) {
      nextStatus.ahead = matched.ahead;
      nextStatus.behind = matched.behind;
    }
    this.setData({
      branches: nextBranches,
      status: nextStatus,
      errorMessage: `演示模式：已切换到 ${branch}`,
    });
    wx.showToast({ title: `已切到 ${branch}`, icon: "none" });
  },
});
