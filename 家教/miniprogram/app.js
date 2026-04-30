App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:3000/api'
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    } else {
      this.checkLoginStatus();
    }
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      this.getUserInfo();
    }
  },

  async wechatLogin() {
    try {
      const loginRes = await wx.login();
      
      if (!loginRes.code) {
        throw new Error('微信登录失败');
      }

      const response = await this.request({
        url: '/auth/login',
        method: 'POST',
        data: { code: loginRes.code },
        needAuth: false
      });

      if (response.code === 200) {
        const { token, user } = response.data;
        this.globalData.token = token;
        this.globalData.userInfo = user;
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', user);
        return { success: true, user };
      }
      
      throw new Error(response.message || '登录失败');
    } catch (error) {
      console.error('微信登录错误:', error);
      return { success: false, error: error.message };
    }
  },

  async getUserInfo() {
    try {
      const response = await this.request({
        url: '/auth/profile',
        method: 'GET'
      });

      if (response.code === 200) {
        const { user, profile } = response.data;
        this.globalData.userInfo = { ...user, profile };
        wx.setStorageSync('userInfo', this.globalData.userInfo);
        return { success: true, user: this.globalData.userInfo };
      }
      
      throw new Error(response.message || '获取用户信息失败');
    } catch (error) {
      console.error('获取用户信息错误:', error);
      return { success: false, error: error.message };
    }
  },

  async request(options) {
    const { url, method = 'GET', data = {}, needAuth = true } = options;
    
    const header = {
      'Content-Type': 'application/json'
    };

    if (needAuth && this.globalData.token) {
      header['Authorization'] = `Bearer ${this.globalData.token}`;
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.baseUrl + url,
        method,
        data,
        header,
        success: (res) => {
          if (res.statusCode === 401) {
            this.globalData.token = null;
            this.globalData.userInfo = null;
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            
            if (needAuth) {
              wx.showToast({ title: '请先登录', icon: 'none' });
              setTimeout(() => {
                wx.reLaunch({ url: '/pages/login/login' });
              }, 1500);
            }
            reject(new Error('未授权'));
            return;
          }
          
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(new Error(res.data.message || '请求失败'));
          }
        },
        fail: (err) => {
          console.error('网络请求失败:', err);
          reject(new Error('网络请求失败'));
        }
      });
    });
  },

  async uploadFile(options) {
    const { url, filePath, name = 'file', formData = {}, needAuth = true } = options;
    
    const header = {};

    if (needAuth && this.globalData.token) {
      header['Authorization'] = `Bearer ${this.globalData.token}`;
    }

    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: this.globalData.baseUrl + url,
        filePath,
        name,
        formData,
        header,
        success: (res) => {
          if (res.statusCode === 401) {
            this.globalData.token = null;
            this.globalData.userInfo = null;
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            wx.showToast({ title: '请先登录', icon: 'none' });
            setTimeout(() => {
              wx.reLaunch({ url: '/pages/login/login' });
            }, 1500);
            reject(new Error('未授权'));
            return;
          }
          
          try {
            const data = JSON.parse(res.data);
            if (res.statusCode === 200) {
              resolve(data);
            } else {
              reject(new Error(data.message || '上传失败'));
            }
          } catch (e) {
            reject(new Error('解析响应失败'));
          }
        },
        fail: (err) => {
          console.error('文件上传失败:', err);
          reject(new Error('文件上传失败'));
        }
      });
    });
  },

  showLoading(title = '加载中...') {
    wx.showLoading({ title, mask: true });
  },

  hideLoading() {
    wx.hideLoading();
  },

  showToast(title, icon = 'none', duration = 2000) {
    wx.showToast({ title, icon, duration });
  }
});
