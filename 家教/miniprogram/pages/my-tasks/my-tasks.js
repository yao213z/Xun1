const app = getApp();

Page({
  data: {
    tasks: [],
    currentStatus: '',
    userInfo: {},
    page: 1,
    pageSize: 10,
    loading: false,
    hasMore: true,
    statusText: {
      'published': '招募中',
      'accepted': '已接单',
      'cancelled': '已取消'
    }
  },

  onLoad() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
  },

  onShow() {
    this.setData({ page: 1, tasks: [], hasMore: true });
    this.loadTasks();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, tasks: [], hasMore: true });
    this.loadTasks().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadTasks();
    }
  },

  switchStatus(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      currentStatus: status,
      page: 1,
      tasks: [],
      hasMore: true
    });
    this.loadTasks();
  },

  async loadTasks() {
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
        url: '/tasks/my',
        method: 'GET',
        data: params
      });

      if (response.code === 200) {
        const { tasks, total } = response.data;
        const newTasks = this.data.page === 1 ? tasks : [...this.data.tasks, ...tasks];
        const hasMore = newTasks.length < total;

        this.setData({
          tasks: newTasks,
          hasMore,
          page: this.data.page + 1
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      console.error('加载任务失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  goToDetail(e) {
    const taskId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/task-detail/task-detail?id=${taskId}`
    });
  },

  editTask(e) {
    e.stopPropagation();
    const taskId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/task-publish/task-publish?id=${taskId}`
    });
  },

  cancelTask(e) {
    e.stopPropagation();
    const taskId = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个任务吗？',
      confirmColor: '#ee0a24',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('取消中...');
          
          try {
            const response = await app.request({
              url: `/tasks/${taskId}/cancel`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '已取消', icon: 'success' });
              setTimeout(() => {
                this.setData({ page: 1, tasks: [], hasMore: true });
                this.loadTasks();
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

  goToPublish() {
    wx.navigateTo({
      url: '/pages/task-publish/task-publish'
    });
  },

  formatTime(timeStr) {
    if (!timeStr) return '';
    
    const date = new Date(timeStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    return `${month}月${day}日 ${hour}:${minute.toString().padStart(2, '0')}`;
  }
});
