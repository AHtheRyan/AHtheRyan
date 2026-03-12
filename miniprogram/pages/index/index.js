// pages/index/index.js
const app = getApp()

Page({
  data: {
    balance: 0,
    loading: true,
    hasUserInfo: false,
  },

  onLoad: function() {
    this.checkLoginAndFetchBalance()
  },

  onShow: function() {
    // 每次显示页面时刷新余额，比如从充值页面返回后
    if (this.data.hasUserInfo) {
      this.fetchBalance()
    }
  },

  checkLoginAndFetchBalance: function() {
    wx.showLoading({ title: '加载中' })
    wx.cloud.callFunction({
      name: 'getUserInfo',
      success: res => {
        if (res.result && res.result.success) {
          this.setData({
            balance: res.result.data.balance || 0,
            hasUserInfo: true,
            loading: false
          })
        } else {
          // 处理获取失败
          this.setData({ loading: false })
          wx.showToast({ title: '获取数据失败', icon: 'none' })
        }
      },
      fail: err => {
        console.error('[云函数] [getUserInfo] 调用失败', err)
        this.setData({ loading: false })
        wx.showToast({ title: '网络异常', icon: 'none' })
      },
      complete: () => {
        wx.hideLoading()
      }
    })
  },

  fetchBalance: function() {
    wx.cloud.callFunction({
      name: 'getUserInfo',
      success: res => {
        if (res.result && res.result.success) {
          this.setData({
            balance: res.result.data.balance || 0
          })
        }
      }
    })
  },

  goToRecharge: function() {
    wx.navigateTo({
      url: '/pages/recharge/index',
    })
  }
})