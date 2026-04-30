const app = getApp();

Page({
  data: {
    users: [],
    currentRole: '',
    page: 1,
    pageSize: 10,
    loading: false,
    hasMore: true,
    showBanModal: false,
    currentUserId: null,
    isBanning: false,
    banReason: '',
    roleText: {
      'parent': '家长',
      'student': '大学生',
      'admin': '管理员'
    },
    studentStatusText: {
      'pending': '审核中',
      'verified': '已认证',
      'rejected': '已拒绝'
    }
  },

  onLoad() {
    this.loadUsers();
  },

  onShow() {
    this.setData({ page: 1, users: [], hasMore: true });
    this.loadUsers();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, users: [], hasMore: true });
    this.loadUsers().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadUsers();
    }
  },

  filterByRole(e) {
    const role = e.currentTarget.dataset.role;
    this.setData({
      currentRole: role,
      page: 1,
      users: [],
      hasMore: true
    });
    this.loadUsers();
  },

  async loadUsers() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      const params = {
        page: this.data.page,
        pageSize: this.data.pageSize
      };

      if (this.data.currentRole) {
        params.role = this.data.currentRole;
      }

      const response = await app.request({
        url: '/admin/users',
        method: 'GET',
        data: params
      });

      if (response.code === 200) {
        const { users, total } = response.data;
        const newUsers = this.data.page === 1 ? users : [...this.data.users, ...users];
        const hasMore = newUsers.length < total;

        this.setData({
          users: newUsers,
          hasMore,
          page: this.data.page + 1
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      console.error('加载用户列表失败:', error);
    } finally {
      this.setData({ loading: false });
    }
  },

  toggleBan(e) {
    const userId = e.currentTarget.dataset.id;
    const isBanned = e.currentTarget.dataset.banned;

    this.setData({
      showBanModal: true,
      currentUserId: userId,
      isBanning: !isBanned,
      banReason: ''
    });
  },

  hideBanModal() {
    this.setData({
      showBanModal: false,
      currentUserId: null,
      isBanning: false,
      banReason: ''
    });
  },

  onBanReasonChange(e) {
    this.setData({ banReason: e.detail.value });
  },

  async confirmBan() {
    const { currentUserId, isBanning, banReason } = this.data;

    if (isBanning && !banReason.trim()) {
      app.showToast('请输入封禁原因');
      return;
    }

    app.showLoading('处理中...');

    try {
      const response = await app.request({
        url: `/admin/ban-user/${currentUserId}`,
        method: 'POST',
        data: {
          isBanned: isBanning,
          banReason: banReason || null
        }
      });

      app.hideLoading();

      if (response.code === 200) {
        this.hideBanModal();
        wx.showToast({ 
          title: isBanning ? '已封禁' : '已解封', 
          icon: 'success' 
        });
        setTimeout(() => {
          this.setData({ page: 1, users: [], hasMore: true });
          this.loadUsers();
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
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  }
});
