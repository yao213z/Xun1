const app = getApp();

Page({
  data: {
    selectedRole: '',
    formData: {
      nickname: '',
      phone: '',
      avatar: ''
    },
    isSubmitting: false
  },

  selectRole(e) {
    const role = e.currentTarget.dataset.role;
    this.setData({ selectedRole: role });
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  chooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        this.setData({
          'formData.avatar': tempFilePath
        });
      }
    });
  },

  async submit() {
    const { selectedRole, formData } = this.data;
    
    if (!selectedRole) {
      app.showToast('请选择身份');
      return;
    }
    
    if (!formData.nickname) {
      app.showToast('请输入昵称');
      return;
    }

    this.setData({ isSubmitting: true });
    app.showLoading('提交中...');

    try {
      let avatarUrl = '';
      
      if (formData.avatar) {
        const uploadRes = await app.uploadFile({
          url: '/auth/upload-student-id',
          filePath: formData.avatar,
          name: 'avatar'
        });
        avatarUrl = (uploadRes.data && uploadRes.data.filePath) || '';
      }

      const response = await app.request({
        url: '/auth/register',
        method: 'POST',
        data: {
          role: selectedRole,
          nickname: formData.nickname,
          phone: formData.phone,
          avatar: avatarUrl
        }
      });

      app.hideLoading();

      if (response.code === 200) {
        const userInfo = wx.getStorageSync('userInfo');
        userInfo.role = selectedRole;
        userInfo.nickname = formData.nickname;
        userInfo.phone = formData.phone;
        userInfo.avatar = avatarUrl;
        
        wx.setStorageSync('userInfo', userInfo);
        app.globalData.userInfo = userInfo;

        wx.showToast({ title: '注册成功', icon: 'success' });
        
        setTimeout(() => {
          if (selectedRole === 'student') {
            wx.redirectTo({ url: '/pages/student-id/student-id' });
          } else {
            wx.switchTab({ url: '/pages/task-square/task-square' });
          }
        }, 1500);
      } else {
        app.showToast(response.message || '注册失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast(error.message || '注册失败');
    } finally {
      this.setData({ isSubmitting: false });
    }
  }
});
