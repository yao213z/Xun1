const app = getApp();

Page({
  data: {
    students: [],
    page: 1,
    pageSize: 10,
    loading: false,
    hasMore: true,
    showRejectModal: false,
    currentStudentId: null,
    rejectReason: ''
  },

  onLoad() {
    this.loadStudents();
  },

  onShow() {
    this.setData({ page: 1, students: [], hasMore: true });
    this.loadStudents();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, students: [], hasMore: true });
    this.loadStudents().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadStudents();
    }
  },

  async loadStudents() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const response = await app.request({
        url: '/admin/pending-students',
        method: 'GET',
        data: {
          page: this.data.page,
          pageSize: this.data.pageSize
        }
      });

      if (response.code === 200) {
        const { students, total } = response.data;
        const newStudents = this.data.page === 1 ? students : [...this.data.students, ...students];
        const hasMore = newStudents.length < total;

        this.setData({
          students: newStudents,
          hasMore,
          page: this.data.page + 1
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      console.error('加载学生列表失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: [url]
    });
  },

  async verifyStudent(e) {
    const studentId = e.currentTarget.dataset.id;
    const status = e.currentTarget.dataset.status;

    wx.showModal({
      title: '确认通过',
      content: '确定要通过该学生的学生证审核吗？',
      success: async (res) => {
        if (res.confirm) {
          app.showLoading('处理中...');
          
          try {
            const response = await app.request({
              url: `/admin/verify-student/${studentId}`,
              method: 'POST',
              data: { status }
            });

            app.hideLoading();

            if (response.code === 200) {
              wx.showToast({ title: '审核通过', icon: 'success' });
              setTimeout(() => {
                this.setData({ page: 1, students: [], hasMore: true });
                this.loadStudents();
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

  showRejectModal(e) {
    const studentId = e.currentTarget.dataset.id;
    this.setData({
      showRejectModal: true,
      currentStudentId: studentId,
      rejectReason: ''
    });
  },

  hideRejectModal() {
    this.setData({
      showRejectModal: false,
      currentStudentId: null,
      rejectReason: ''
    });
  },

  onRejectReasonChange(e) {
    this.setData({ rejectReason: e.detail.value });
  },

  async confirmReject() {
    const { currentStudentId, rejectReason } = this.data;

    if (!rejectReason.trim()) {
      app.showToast('请输入拒绝原因');
      return;
    }

    app.showLoading('处理中...');

    try {
      const response = await app.request({
        url: `/admin/verify-student/${currentStudentId}`,
        method: 'POST',
        data: {
          status: 'rejected',
          rejectReason: rejectReason
        }
      });

      app.hideLoading();

      if (response.code === 200) {
        this.hideRejectModal();
        wx.showToast({ title: '已拒绝', icon: 'success' });
        setTimeout(() => {
          this.setData({ page: 1, students: [], hasMore: true });
          this.loadStudents();
        }, 1500);
      } else {
        app.showToast(response.message || '操作失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast(error.message || '操作失败');
    }
  },

  formatTime(timeStr) {
    if (!timeStr) return '';
    const date = new Date(timeStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  }
});
