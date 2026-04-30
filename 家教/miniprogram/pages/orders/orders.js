const app = getApp();

Page({
  data: {
    orders: [],
    currentStatus: '',
    userInfo: {},
    page: 1,
    pageSize: 10,
    loading: false,
    hasMore: true,
    statusText: {
      'accepted': '已接单',
      'completed': '已完成待确认',
      'confirmed': '待评价',
      'reviewed': '已完成'
    }
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
  },

  onShow() {
    this.setData({ page: 1, orders: [], hasMore: true });
    this.loadOrders();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, orders: [], hasMore: true });
    this.loadOrders().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadOrders();
    }
  },

  switchStatus(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      currentStatus: status,
      page: 1,
      orders: [],
      hasMore: true
    });
    this.loadOrders();
  },

  async loadOrders() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const params = {
        page: this.data.page,
        pageSize: this.data.pageSize
      };

      if (this.data.currentStatus) {
        params.status = this.data.currentStatus;
      }

      const response = await app.request({
        url: '/orders',
        method: 'GET',
        data: params
      });

      if (response.code === 200) {
        const { orders, total } = response.data;
        const newOrders = this.data.page === 1 ? orders : [...this.data.orders, ...orders];
        const hasMore = newOrders.length < total;

        this.setData({
          orders: newOrders,
          hasMore,
          page: this.data.page + 1
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      console.error('加载订单失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  goToDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${orderId}`
    });
  },

  async completeOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;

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
                this.setData({ page: 1, orders: [], hasMore: true });
                this.loadOrders();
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

  async confirmOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;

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

  goToReview(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.orderId;
    wx.navigateTo({
      url: `/pages/review/review?orderId=${orderId}`
    });
  },

  formatTime(timeStr) {
    if (!timeStr) return '';
    
    const date = new Date(timeStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  }
});
