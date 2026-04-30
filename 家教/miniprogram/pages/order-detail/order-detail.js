const app = getApp();

Page({
  data: {
    orderId: '',
    order: {},
    userInfo: {},
    showActionBar: false,
    statusText: {
      'accepted': '已接单',
      'completed': '已完成待确认',
      'confirmed': '待评价',
      'reviewed': '已完成'
    }
  },

  onLoad(options) {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
    
    if (options.id) {
      this.setData({ orderId: options.id });
      this.loadOrderDetail();
    }
  },

  onShow() {
    if (this.data.orderId) {
      this.loadOrderDetail();
    }
  },

  async loadOrderDetail() {
    if (!this.data.orderId) return;

    app.showLoading('加载中...');

    try {
      const response = await app.request({
        url: `/orders/${this.data.orderId}`,
        method: 'GET'
      });

      app.hideLoading();

      if (response.code === 200) {
        const order = response.data;
        const userInfo = this.data.userInfo;

        let showActionBar = false;
        if (order.status === 'accepted' && userInfo.role === 'student') {
          showActionBar = true;
        } else if (order.status === 'completed' && userInfo.role === 'parent') {
          showActionBar = true;
        } else if (order.status === 'confirmed' && userInfo.role === 'parent') {
          showActionBar = true;
        }

        this.setData({ order, showActionBar });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast('加载失败');
      console.error('加载订单详情失败:', error);
    }
  },

  async completeOrder() {
    const orderId = this.data.orderId;

    wx.showModal({
      title: '确认完成',
      content: '确定要标记这个订单为完成吗？',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('提交中...');
          
          try {
            const response = await app.request({
              url: `/orders/${orderId}/complete`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '提交成功', icon: 'success' });
              setTimeout(() => {
                this.loadOrderDetail();
              }, 1500);
            } else {
              app.showToast(response.message || '操作失败');
            }
          } catch (error) {
            app.hideLoading();
            app.showToast(error.message || '操作失败');
          }
        }
      }
    });
  },

  async confirmOrder() {
    const orderId = this.data.orderId;

    wx.showModal({
      title: '确认完成',
      content: '确认该家教任务已完成吗？',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('确认中...');
          
          try {
            const response = await app.request({
              url: `/orders/${orderId}/confirm`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '确认成功', icon: 'success' });
              setTimeout(() => {
                wx.navigateTo({
                  url: `/pages/review/review?orderId=${orderId}`
                });
              }, 1500);
            } else {
              app.showToast(response.message || '操作失败');
            }
          } catch (error) {
            app.hideLoading();
            app.showToast(error.message || '操作失败');
          }
        }
      }
    });
  },

  goToReview() {
    wx.navigateTo({
      url: `/pages/review/review?orderId=${this.data.orderId}`
    });
  },

  formatTime(timeStr) {
    if (!timeStr) return '';
    const date = new Date(timeStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    return `${year}年${month}月${day}日 ${hour}:${minute.toString().padStart(2, '0')}`;
  }
});
