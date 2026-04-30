const app = getApp();

Page({
  data: {
    orderId: '',
    order: null,
    rating: 0,
    comment: '',
    isSubmitting: false,
    ratingText: {
      0: '请选择评分',
      1: '非常差',
      2: '较差',
      3: '一般',
      4: '满意',
      5: '非常满意'
    }
  },

  onLoad(options) {
    if (options.orderId) {
      this.setData({ orderId: options.orderId });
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
        this.setData({ order: response.data });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast('加载失败');
      console.error('加载订单详情失败:', error);
    }
  },

  setRating(e) {
    const rating = e.currentTarget.dataset.rating;
    this.setData({ rating });
  },

  onCommentChange(e) {
    this.setData({ comment: e.detail.value });
  },

  async submit() {
    const { orderId, rating, comment, isSubmitting } = this.data;

    if (rating === 0) {
      app.showToast('请选择评分');
      return;
    }

    if (isSubmitting) return;

    this.setData({ isSubmitting: true });
    app.showLoading('提交中...');

    try {
      const response = await app.request({
        url: '/reviews',
        method: 'POST',
        data: {
          orderId: orderId,
          rating: rating,
          comment: comment
        }
      });

      app.hideLoading();

      if (response.code === 200) {
        wx.showToast({ title: '评价成功', icon: 'success' });
        
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        app.showToast(response.message || '提交失败');
        this.setData({ isSubmitting: false });
      }
    } catch (error) {
      app.hideLoading();
      app.showToast(error.message || '提交失败');
      this.setData({ isSubmitting: false });
    }
  }
});
