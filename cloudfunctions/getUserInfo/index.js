// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const usersCollection = db.collection('users')

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 尝试获取用户信息
    const userRes = await usersCollection.where({
      _openid: openid
    }).get()

    if (userRes.data.length > 0) {
      // 用户存在，返回用户信息
      return {
        success: true,
        data: userRes.data[0]
      }
    } else {
      // 用户不存在，初始化余额为 0
      const newUser = {
        _openid: openid,
        balance: 0,
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
      await usersCollection.add({
        data: newUser
      })

      return {
        success: true,
        data: newUser
      }
    }
  } catch (err) {
    console.error(err)
    return {
      success: false,
      errMsg: err.message
    }
  }
}