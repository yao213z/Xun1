const app = getApp();

Page({
  data: {
    userInfo: {},
    roleText: {
      'parent': '家长',
      'student': '大学生',
      'admin': '管理员'
    },
    roleIcon: {
      'parent': '👨‍👩‍👧‍👦',
      'student': '🎓',
      'admin': '👑'
    },
    studentStatusText: {
      'pending': '审核中',
      'verified': '已通过',
      'rejected': '已拒绝'
    }
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
  },

  onShow() {
    this.loadUserInfo();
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

  goToMyTasks() {
    wx.switchTab({ url: '/pages/my-tasks/my-tasks' });
  },

  goToOrders() {
    wx.switchTab({ url: '/pages/orders/orders' });
  },

  goToReviews() {
    const userId = this.data.userInfo.id;
    wx.navigateTo({
      url: `/pages/review-list/review-list?studentId=${userId}`
    });
  },

  goToStudentId() {
    wx.navigateTo({ url: '/pages/student-id/student-id' });
  },

  goToPublish() {
    wx.navigateTo({ url: '/pages/task-publish/task-publish' });
  },

  goToAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  },

  editProfile() {
    app.showToast('功能开发中');
  },

  switchRole() {
    wx.showModal({
      title: '切换身份',
      content: '切换身份需要重新注册，确定要切换吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo');
          app.globalData.userInfo = null;
          wx.redirectTo({ url: '/pages/register/register' });
        }
      }
    });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          app.globalData.token = null;
          app.globalData.userInfo = null;
          
          wx.reLaunch({ url: '/pages/login/login' });
        }
      }
    });
  }
});
