import type { UserRecord } from '@/types'

const SURNAMES = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡']
const GIVEN = ['子轩', '雨桐', '浩然', '思远', '嘉怡', '一鸣', '欣妍', '博文', '语彤', '泽宇', '若曦', '明哲', '清越', '安然', '书瑶']
const DEPARTMENTS = ['研发中心', '产品设计', '市场运营', '客户成功', '数据平台', '人力资源']
const ROLES: UserRecord['role'][] = ['管理员', '编辑', '访客']
const STATUSES: UserRecord['status'][] = ['启用', '停用']
const AVATAR_COLORS = ['#1677ff', '#52c41a', '#fa8c16', '#eb2f96', '#722ed1', '#13c2c2', '#f5222d']

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function randomPick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

export function randomShuffle<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function randomId(prefix = 'id'): string {
  const stamp = Date.now().toString(36).slice(-5)
  return `${prefix}-${stamp}-${randomInt(1000, 9999)}`
}

export function randomDate(daysBack = 365): string {
  const offset = randomInt(0, daysBack) * 24 * 60 * 60 * 1000
  return new Date(Date.now() - offset).toISOString().slice(0, 10)
}

export function generateUsers(count = 60): UserRecord[] {
  return Array.from({ length: count }, (_, index) => {
    const name = `${randomPick(SURNAMES)}${randomPick(GIVEN)}`
    return {
      id: randomId('u'),
      name,
      email: `user${index + 1}${randomInt(10, 99)}@example.com`,
      department: randomPick(DEPARTMENTS),
      role: randomPick(ROLES),
      status: randomPick(STATUSES),
      age: randomInt(20, 45),
      createdAt: randomDate(400),
      avatarColor: randomPick(AVATAR_COLORS),
    }
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function generateTrend(days = 7): number[] {
  let value = randomInt(60, 120)
  return Array.from({ length: days }, () => {
    value = Math.max(20, Math.min(240, value + randomInt(-35, 45)))
    return value
  })
}

export function generateActivities(count = 6) {
  const actions = ['提交了代码', '发布了文章', '更新了配置', '评论了一条动态', '完成了任务']
  return randomShuffle(actions)
    .slice(0, count)
    .map((action) => ({
      id: randomId('a'),
      user: `${randomPick(SURNAMES)}${randomPick(GIVEN)}`,
      action,
      minutesAgo: randomInt(2, 720),
      color: randomPick(AVATAR_COLORS),
    }))
}
