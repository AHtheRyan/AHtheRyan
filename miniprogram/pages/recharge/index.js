// pages/recharge/index.js
Page({
  data: {
    amounts: [500, 300, 200, 100, 50, 20],
    selectedAmount: null,
    customAmount: '',
    loading: false
  },

  selectAmount: function(e) {
    const amount = e.currentTarget.dataset.amount;
    this.setData({
      selectedAmount: amount,
      customAmount: '' // 清空自定义输入
    });
  },

  onCustomAmountInput: function(e) {
    let val = e.detail.value;
    // 只保留数字和两位小数
    val = val.replace(/[^\d.]/g, '')
             .replace(/\.{2,}/g, '.')
             .replace('.', '$#$').replace(/\./g, '').replace('$#$', '.')
             .replace(/^(\-)*(\d+)\.(\d\d).*$/, '$1$2.$3');

    this.setData({
      customAmount: val,
      selectedAmount: null // 清除预设选中状态
    });
    return val;
  },

  getPayAmount: function() {
    if (this.data.selectedAmount !== null) {
      return parseFloat(this.data.selectedAmount);
    }
    if (this.data.customAmount) {
      return parseFloat(this.data.customAmount);
    }
    return 0;
  },

  handlePay: function() {
    const amount = this.getPayAmount();
    if (amount <= 0 || isNaN(amount)) {
      wx.showToast({
        title: '请输入或选择有效充值金额',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    // 这里调用云函数进行模拟充值
    wx.cloud.callFunction({
      name: 'recharge',
      data: {
        amount: amount
      },
      success: res => {
        if (res.result && res.result.success) {
          wx.showToast({
            title: '充值成功',
            icon: 'success',
            duration: 2000
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 2000);
        } else {
          wx.showToast({
            title: res.result.msg || '充值失败',
            icon: 'none'
          });
        }
      },
      fail: err => {
        console.error('[云函数] [recharge] 调用失败', err);
        wx.showToast({
          title: '网络异常，请重试',
          icon: 'none'
        });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  }
});