const app = getApp();

Page({
  data: {
    taskId: '',
    task: {},
    userInfo: {},
    showActionBar: false,
    canAccept: false,
    canEdit: false,
    canCancel: false,
    statusText: {
      'published': '招募中',
      'accepted': '已接单',
      'cancelled': '已取消'
    },
    orderStatusText: {
      'accepted': '已接单',
      'completed': '已完成待确认',
      'confirmed': '已确认完成',
      'reviewed': '已评价'
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ taskId: options.id });
      this.loadTaskDetail();
    }
  },

  onShow() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
    if (this.data.taskId) {
      this.loadTaskDetail();
    }
  },

  async loadTaskDetail() {
    if (!this.data.taskId) return;

    app.showLoading('加载中...');

    try {
      const response = await app.request({
        url: `/tasks/${this.data.taskId}`,
        method: 'GET'
      });

      app.hideLoading();

      if (response.code === 200) {
        const task = response.data;
        const userInfo = this.data.userInfo;

        const isParent = userInfo.role === 'parent';
        const isStudent = userInfo.role === 'student';
        const isMyTask = task.parent_id === userInfo.id;

        let showActionBar = false;
        let canAccept = false;
        let canEdit = false;
        let canCancel = false;

        if (task.status === 'published') {
          if (isMyTask && isParent) {
            showActionBar = true;
            canEdit = true;
            canCancel = true;
          } else if (isStudent && !isMyTask) {
            showActionBar = true;
            canAccept = userInfo.studentIdStatus === 'verified';
          }
        }

        this.setData({
          task,
          showActionBar,
          canAccept,
          canEdit,
          canCancel
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast('加载失败');
      console.error('加载任务详情失败:', error);
    }
  },

  async acceptTask() {
    const userInfo = this.data.userInfo;
    
    if (userInfo.studentIdStatus !== 'verified') {
      wx.showModal({
        title: '提示',
        content: '您需要先通过学生证审核才能接单',
        confirmText: '去审核',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/student-id/student-id' });
          }
        }
      });
      return;
    }

    wx.showModal({
      title: '确认接单',
      content: '确定要接这个任务吗？',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('接单中...');
          
          try {
            const response = await app.request({
              url: `/tasks/${this.data.taskId}/accept`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '接单成功', icon: 'success' });
              setTimeout(() => {
                this.loadTaskDetail();
              }, 1500);
            } else {
              app.showToast(response.message || '接单失败');
            }
          } catch (error) {
            app.hideLoading();
            app.showToast(error.message || '接单失败');
          }
        }
      }
    });
  },

  editTask() {
    wx.navigateTo({
      url: `/pages/task-publish/task-publish?id=${this.data.taskId}`
    });
  },

  cancelTask() {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个任务吗？',
      confirmColor: '#ee0a24',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('取消中...');
          
          try {
            const response = await app.request({
              url: `/tasks/${this.data.taskId}/cancel`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '已取消', icon: 'success' });
              setTimeout(() => {
                this.loadTaskDetail();
              }, 1500);
            } else {
              app.showToast(response.message || '取消失败');
            }
          } catch (error) {
            app.hideLoading();
            app.showToast(error.message || '取消失败');
          }
        }
      }
    });
  },

  async completeOrder() {
    const order = this.data.task.order;
    if (!order) return;

    wx.showModal({
      title: '确认完成',
      content: '确定要标记这个订单为完成吗？',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('提交中...');
          
          try {
            const response = await app.request({
              url: `/orders/${order.id}/complete`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '提交成功', icon: 'success' });
              setTimeout(() => {
                this.loadTaskDetail();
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
    const order = this.data.task.order;
    if (!order) return;

    wx.showModal({
      title: '确认完成',
      content: '确认该家教任务已完成吗？确认后可以进行评价。',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('确认中...');
          
          try {
            const response = await app.request({
              url: `/orders/${order.id}/confirm`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '确认成功', icon: 'success' });
              setTimeout(() => {
                wx.navigateTo({
                  url: `/pages/review/review?orderId=${order.id}`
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
