const app = getApp();

Page({
  data: {
    statistics: {
      users: {},
      tasks: {},
      orders: {},
      reviews: {}
    }
  },

  onLoad() {
    this.loadStatistics();
  },

  onShow() {
    this.loadStatistics();
  },

  async loadStatistics() {
    try {
      const response = await app.request({
        url: '/admin/statistics',
        method: 'GET'
      });

      if (response.code === 200) {
        this.setData({ statistics: response.data });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
      app.showToast('加载失败');
    }
  },

  goToPendingStudents() {
    wx.navigateTo({ url: '/pages/admin-students/admin-students' });
  },

  goToUserManage() {
    wx.navigateTo({ url: '/pages/admin-users/admin-users' });
  }
});
