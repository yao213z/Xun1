const app = getApp();

Page({
  data: {
    userInfo: {},
    roleText: {
      'parent': '家长',
      'student': '大学生',
      'admin': '管理员'
    },
    studentStatusText: {
      'pending': '审核中',
      'verified': '已认证',
      'rejected': '已拒绝'
    }
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
    this.checkLogin();
  },

  onShow() {
    this.loadUserInfo();
  },

  checkLogin() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  async loadUserInfo() {
    try {
      const response = await app.getUserInfo();
      if (response.success) {
        this.setData({ userInfo: response.user });
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  },

  goToTaskSquare() {
    wx.switchTab({ url: '/pages/task-square/task-square' });
  },

  goToMyTasks() {
    wx.switchTab({ url: '/pages/my-tasks/my-tasks' });
  },

  goToOrders() {
    wx.switchTab({ url: '/pages/orders/orders' });
  },

  goToPublish() {
    wx.navigateTo({ url: '/pages/task-publish/task-publish' });
  },

  goToStudentId() {
    wx.navigateTo({ url: '/pages/student-id/student-id' });
  },

  goToAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  }
});
