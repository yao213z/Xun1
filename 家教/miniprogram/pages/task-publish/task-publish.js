const app = getApp();

Page({
  data: {
    taskId: '',
    isEdit: false,
    formData: {
      title: '',
      subject: '',
      grade: '',
      price: '',
      priceUnit: 'hour',
      address: '',
      latitude: '',
      longitude: '',
      startTime: '',
      endTime: '',
      description: '',
      requirements: ''
    },
    subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治', '音乐', '美术', '体育'],
    grades: ['小学一年级', '小学二年级', '小学三年级', '小学四年级', '小学五年级', '小学六年级',
             '初中一年级', '初中二年级', '初中三年级', '高中一年级', '高中二年级', '高中三年级'],
    priceUnits: ['元/小时', '元/次', '元/月'],
    priceUnitMap: { '元/小时': 'hour', '元/次': 'session', '元/月': 'month' },
    subjectIndex: -1,
    gradeIndex: -1,
    priceUnitIndex: 0,
    dateTimeRange: [],
    startDateTimeValue: [0, 0, 0, 0],
    endDateTimeValue: [0, 0, 0, 0],
    isSubmitting: false
  },

  onLoad(options) {
    this.initDateTimeRange();
    
    if (options.id) {
      this.setData({ 
        taskId: options.id,
        isEdit: true
      });
      wx.setNavigationBarTitle({ title: '编辑任务' });
      this.loadTaskDetail();
    }
  },

  initDateTimeRange() {
    const years = [];
    const months = [];
    const days = [];
    const hours = [];

    const now = new Date();
    const currentYear = now.getFullYear();
    
    for (let i = 0; i < 3; i++) {
      years.push((currentYear + i).toString());
    }

    for (let i = 1; i <= 12; i++) {
      months.push(i.toString().padStart(2, '0'));
    }

    for (let i = 1; i <= 31; i++) {
      days.push(i.toString().padStart(2, '0'));
    }

    for (let i = 0; i <= 23; i++) {
      hours.push(i.toString().padStart(2, '0') + ':00');
    }

    this.setData({
      dateTimeRange: [years, months, days, hours]
    });
  },

  async loadTaskDetail() {
    app.showLoading('加载中...');

    try {
      const response = await app.request({
        url: `/tasks/${this.data.taskId}`,
        method: 'GET'
      });

      app.hideLoading();

      if (response.code === 200) {
        const task = response.data;
        
        const subjectIndex = this.data.subjects.indexOf(task.subject);
        const gradeIndex = this.data.grades.indexOf(task.grade);
        
        this.setData({
          formData: {
            title: task.title,
            subject: task.subject,
            grade: task.grade,
            price: task.price.toString(),
            priceUnit: task.price_unit,
            address: task.address || '',
            latitude: task.latitude || '',
            longitude: task.longitude || '',
            startTime: task.start_time || '',
            endTime: task.end_time || '',
            description: task.description || '',
            requirements: task.requirements || ''
          },
          subjectIndex,
          gradeIndex
        });
      } else {
        app.showToast(response.message || '加载失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast('加载失败');
    }
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  onSubjectChange(e) {
    const index = e.detail.value;
    this.setData({
      subjectIndex: index,
      'formData.subject': this.data.subjects[index]
    });
  },

  onGradeChange(e) {
    const index = e.detail.value;
    this.setData({
      gradeIndex: index,
      'formData.grade': this.data.grades[index]
    });
  },

  onPriceUnitChange(e) {
    const index = e.detail.value;
    const unitText = this.data.priceUnits[index];
    this.setData({
      priceUnitIndex: index,
      'formData.priceUnit': this.data.priceUnitMap[unitText]
    });
  },

  chooseLocation() {
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          'formData.address': res.address,
          'formData.latitude': res.latitude,
          'formData.longitude': res.longitude
        });
      },
      fail: () => {
        app.showToast('获取位置失败');
      }
    });
  },

  onStartDateTimeChange(e) {
    const value = e.detail.value;
    const { dateTimeRange } = this.data;
    const dateStr = `${dateTimeRange[0][value[0]]}-${dateTimeRange[1][value[1]]}-${dateTimeRange[2][value[2]]} ${dateTimeRange[3][value[3]]}`;
    
    this.setData({
      startDateTimeValue: value,
      'formData.startTime': dateStr
    });
  },

  onEndDateTimeChange(e) {
    const value = e.detail.value;
    const { dateTimeRange } = this.data;
    const dateStr = `${dateTimeRange[0][value[0]]}-${dateTimeRange[1][value[1]]}-${dateTimeRange[2][value[2]]} ${dateTimeRange[3][value[3]]}`;
    
    this.setData({
      endDateTimeValue: value,
      'formData.endTime': dateStr
    });
  },

  async submit() {
    const { formData, isEdit, taskId, isSubmitting } = this.data;

    if (!formData.title) {
      app.showToast('请输入任务标题');
      return;
    }
    if (!formData.subject) {
      app.showToast('请选择科目');
      return;
    }
    if (!formData.grade) {
      app.showToast('请选择年级');
      return;
    }
    if (!formData.price) {
      app.showToast('请输入报酬');
      return;
    }

    if (isSubmitting) return;

    this.setData({ isSubmitting: true });
    app.showLoading(isEdit ? '保存中...' : '发布中...');

    try {
      const requestData = {
        title: formData.title,
        subject: formData.subject,
        grade: formData.grade,
        price: parseFloat(formData.price),
        priceUnit: formData.priceUnit,
        address: formData.address,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        startTime: formData.startTime || null,
        endTime: formData.endTime || null,
        description: formData.description,
        requirements: formData.requirements
      };

      let response;
      if (isEdit) {
        response = await app.request({
          url: `/tasks/${taskId}`,
          method: 'PUT',
          data: requestData
        });
      } else {
        response = await app.request({
          url: '/tasks',
          method: 'POST',
          data: requestData
        });
      }

      app.hideLoading();

      if (response.code === 200) {
        wx.showToast({ 
          title: isEdit ? '保存成功' : '发布成功', 
          icon: 'success' 
        });
        
        setTimeout(() => {
          if (isEdit) {
            wx.navigateBack();
          } else {
            wx.switchTab({ url: '/pages/my-tasks/my-tasks' });
          }
        }, 1500);
      } else {
        app.showToast(response.message || '操作失败');
      }
    } catch (error) {
      app.hideLoading();
      app.showToast(error.message || '操作失败');
    } finally {
      this.setData({ isSubmitting: false });
    }
  }
});
