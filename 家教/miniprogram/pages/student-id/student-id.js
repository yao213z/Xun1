const app = getApp();

Page({
  data: {
    currentStatus: '',
    cardImage: '',
    rejectReason: '',
    tempImage: '',
    isSubmitting: false,
    statusText: {
      'pending': '审核中',
      'verified': '已通过',
      'rejected': '已拒绝'
    }
  },

  onLoad() {
    this.loadStatus();
  },

  onShow() {
    this.loadStatus();
  },

  async loadStatus() {
    try {
      const response = await app.request({
        url: '/auth/student-id-status',
        method: 'GET'
      });

      if (response.code === 200) {
        const { status, cardImage } = response.data;
        this.setData({
          currentStatus: status || '',
          cardImage: cardImage || ''
        });
      }
    } catch (error) {
      console.error('获取审核状态失败:', error);
    }
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        this.setData({ tempImage: tempFilePath });
      },
      fail: () => {
        app.showToast('选择图片失败');
      }
    });
  },

  async submit() {
    if (!this.data.tempImage) {
      app.showToast('请先上传学生证照片');
      return;
    }

    if (this.data.isSubmitting) return;

    this.setData({ isSubmitting: true });
    app.showLoading('提交中...');

    try {
      const response = await app.uploadFile({
        url: '/auth/upload-student-id',
        filePath: this.data.tempImage,
        name: 'studentIdCard'
      });

      app.hideLoading();

      if (response.code === 200) {
        wx.showToast({ title: '提交成功', icon: 'success' });
        
        setTimeout(() => {
          this.setData({
            currentStatus: 'pending',
            tempImage: '',
            isSubmitting: false
          });
          this.loadStatus();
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
  },

  goToSquare() {
    wx.switchTab({ url: '/pages/task-square/task-square' });
  }
});
