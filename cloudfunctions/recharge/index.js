// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const usersCollection = db.collection('users')
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const amount = parseFloat(event.amount)

  if (isNaN(amount) || amount <= 0) {
    return {
      success: false,
      msg: '无效的充值金额'
    }
  }

  try {
    // 使用 db.command.inc 原子操作增加余额
    const updateRes = await usersCollection.where({
      _openid: openid
    }).update({
      data: {
        balance: _.inc(amount),
        updateTime: db.serverDate()
      }
    })

    if (updateRes.stats.updated === 1) {
      // 记录充值流水（可选，但推荐）
      await db.collection('recharge_records').add({
        data: {
          _openid: openid,
          amount: amount,
          type: 'simulate',
          createTime: db.serverDate()
        }
      })

      return {
        success: true,
        msg: '充值成功'
      }
    } else {
      // 可能是用户不存在，重新初始化再加金额
      const newUser = {
        _openid: openid,
        balance: amount,
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }
      await usersCollection.add({
        data: newUser
      })

      await db.collection('recharge_records').add({
        data: {
          _openid: openid,
          amount: amount,
          type: 'simulate',
          createTime: db.serverDate()
        }
      })

      return {
        success: true,
        msg: '充值成功并初始化账户'
      }
    }
  } catch (err) {
    console.error(err)
    return {
      success: false,
      msg: '充值系统异常，请稍后重试',
      errMsg: err.message
    }
  }
}