const app = getApp();

Page({
  data: {
    isLogging: false
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      if (userInfo.role) {
        wx.switchTab({ url: '/pages/task-square/task-square' });
      } else {
        wx.redirectTo({ url: '/pages/register/register' });
      }
    }
  },

  async onGetUserInfo(e) {
    if (this.data.isLogging) return;

    this.setData({ isLogging: true });
    app.showLoading('登录中...');

    try {
      const result = await app.wechatLogin();
      app.hideLoading();
      
      if (result.success) {
        const { user } = result;
        
        if (user.role) {
          wx.showToast({ title: '登录成功', icon: 'success' });
          setTimeout(() => {
            wx.switchTab({ url: '/pages/task-square/task-square' });
          }, 1500);
        } else {
          wx.redirectTo({ url: '/pages/register/register' });
        }
      } else {
        app.showToast(result.error || '登录失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast(error.message || '登录失败');
    } finally {
      this.setData({ isLogging: false });
    }
  }
});
