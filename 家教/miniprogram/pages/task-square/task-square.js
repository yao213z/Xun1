const app = getApp();

Page({
  data: {
    tasks: [],
    subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'],
    currentSubject: '',
    page: 1,
    pageSize: 10,
    loading: false,
    hasMore: true
  },

  onLoad() {
    this.loadTasks();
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

  filterBySubject(e) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({
      currentSubject: subject,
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

      if (this.data.currentSubject) {
        params.subject = this.data.currentSubject;
      }

      const response = await app.request({
        url: '/tasks/square',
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
      app.showToast('加载失败');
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

  async acceptTask(e) {
    const taskId = e.currentTarget.dataset.id;
    
    const userInfo = app.globalData.userInfo;
    if (userInfo.role !== 'student') {
      app.showToast('只有大学生可以接单');
      return;
    }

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
              url: `/tasks/${taskId}/accept`,
              method: 'POST'
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '接单成功', icon: 'success' });
              setTimeout(() => {
                this.setData({ page: 1, tasks: [], hasMore: true });
                this.loadTasks();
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

  formatTime(timeStr) {
    if (!timeStr) return '';
    
    const date = new Date(timeStr);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) {
      return '刚刚';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}小时前`;
    } else {
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    }
  }
});
