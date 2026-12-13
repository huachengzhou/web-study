import dayjs from 'dayjs'

/** 付款周期：每月 / 每季 / 每半年 / 每年（单位：月） */
export type RentCycle = 1 | 3 | 6 | 12

export interface RentPlanInput {
  /** 每期基础租金中的「月租金」 */
  monthlyRent: number
  /** 每月固定杂费（物业、水电、网络等） */
  monthlyMisc: number
  /** 付款周期（月数） */
  cycleMonths: RentCycle
  /** 起租日 YYYY-MM-DD */
  startDate: string
  /** 退租日 YYYY-MM-DD */
  endDate: string
  /** 押金月数（0 表示无押金） */
  depositMonths: number
  /** 分摊人数（至少 1） */
  people: number
}

export interface RentPeriod {
  key: number
  period: number
  /** 该期付款日期（覆盖期开始日，预付制） */
  payDate: string
  coverStart: string
  coverEnd: string
  days: number
  rent: number
  misc: number
  /** 仅首期收取的押金 */
  deposit: number
  total: number
  perPerson: number
  cumulative: number
  /** 最后一期不足完整周期，按天数折算 */
  isPartial: boolean
}

export interface RentPlanResult {
  rows: RentPeriod[]
  cycleCount: number
  totalDays: number
  totalRent: number
  totalMisc: number
  totalDeposit: number
  /** 含押金应付总额 */
  totalWithDeposit: number
  /** 实际居住成本（不含可退押金） */
  totalCost: number
  perPersonCost: number
  perPersonWithDeposit: number
  firstPayment: number
  firstPaymentPerPerson: number
  valid: boolean
  reason?: string
}

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

/**
 * 计算 [start, endExclusive) 覆盖的月数（可为小数）。
 */
function monthsCovered(start: dayjs.Dayjs, endExclusive: dayjs.Dayjs): number {
  let months = 0
  let cursor = start
  while (cursor.isBefore(endExclusive)) {
    const nextMonth = cursor.startOf('month').add(1, 'month')
    const segmentEnd = nextMonth.isBefore(endExclusive) ? nextMonth : endExclusive
    const daysInMonth = cursor.daysInMonth()
    months += segmentEnd.diff(cursor, 'day') / daysInMonth
    cursor = nextMonth
  }
  return months
}

export function calcRentPlan(input: RentPlanInput): RentPlanResult {
  const empty: RentPlanResult = {
    rows: [],
    cycleCount: 0,
    totalDays: 0,
    totalRent: 0,
    totalMisc: 0,
    totalDeposit: 0,
    totalWithDeposit: 0,
    totalCost: 0,
    perPersonCost: 0,
    perPersonWithDeposit: 0,
    firstPayment: 0,
    firstPaymentPerPerson: 0,
    valid: false,
  }

  if (!input.startDate || !input.endDate) return { ...empty, reason: '请选择起租与退租日期' }

  const start = dayjs(input.startDate)
  const end = dayjs(input.endDate)
  if (!start.isValid() || !end.isValid()) return { ...empty, reason: '日期格式不正确' }
  if (end.isBefore(start, 'day')) return { ...empty, reason: '退租日期不能早于起租日期' }

  const people = Math.max(1, Math.floor(input.people) || 1)
  const monthlyRent = Math.max(0, input.monthlyRent || 0)
  const monthlyMisc = Math.max(0, input.monthlyMisc || 0)
  const cycle = Math.max(1, input.cycleMonths || 1)
  const depositMonths = Math.max(0, input.depositMonths || 0)
  const deposit = round2(monthlyRent * depositMonths)

  const rows: RentPeriod[] = []
  let cursor = start
  let cumulative = 0
  const MAX_PERIODS = 600

  while ((cursor.isBefore(end) || cursor.isSame(end, 'day')) && rows.length < MAX_PERIODS) {
    const fullEnd = cursor.add(cycle, 'month')
    const naturalEnd = fullEnd.subtract(1, 'day')
    const coverEnd = naturalEnd.isAfter(end, 'day') ? end : naturalEnd
    const days = coverEnd.diff(cursor, 'day') + 1

    // 新增特判：如果刚好走到退租日，且之前已经有完整的期数记录，且这一期只覆盖了这一天
    // 说明这是为了凑整月/整年所选的退房日，直接忽略，不再额外生成一期。
    if (cursor.isSame(end, 'day') && rows.length > 0 && coverEnd.isSame(cursor, 'day')) {
      break
    }

    // 判断是否为完整周期（没有被退租日期截断）
    const isFullCycle = coverEnd.isSame(naturalEnd, 'day')
    const isPartial = !isFullCycle

    let rent = 0
    let misc = 0

    if (isFullCycle) {
      // 完整周期：直接按付款周期的固定月数计算，不受大小月影响
      rent = round2(monthlyRent * cycle)
      misc = round2(monthlyMisc * cycle)
    } else {
      // 不足整期：按实际覆盖月数进行天数折算
      const coveredMonths = monthsCovered(cursor, coverEnd.add(1, 'day'))
      rent = round2(monthlyRent * coveredMonths)
      misc = round2(monthlyMisc * coveredMonths)
    }

    const periodDeposit = rows.length === 0 ? deposit : 0
    const total = round2(rent + misc + periodDeposit)
    cumulative = round2(cumulative + total)

    rows.push({
      key: rows.length + 1,
      period: rows.length + 1,
      payDate: cursor.format('YYYY-MM-DD'),
      coverStart: cursor.format('YYYY-MM-DD'),
      coverEnd: coverEnd.format('YYYY-MM-DD'),
      days,
      rent,
      misc,
      deposit: periodDeposit,
      total,
      perPerson: round2(total / people),
      cumulative,
      isPartial,
    })

    cursor = fullEnd
  }

  const totalRent = round2(rows.reduce((sum, row) => sum + row.rent, 0))
  const totalMisc = round2(rows.reduce((sum, row) => sum + row.misc, 0))
  const totalCost = round2(totalRent + totalMisc)
  const totalWithDeposit = round2(totalCost + deposit)

  return {
    rows,
    cycleCount: rows.length,
    totalDays: end.diff(start, 'day') + 1,
    totalRent,
    totalMisc,
    totalDeposit: rows.length ? deposit : 0,
    totalWithDeposit,
    totalCost,
    perPersonCost: round2(totalCost / people),
    perPersonWithDeposit: round2(totalWithDeposit / people),
    firstPayment: rows[0]?.total ?? 0,
    firstPaymentPerPerson: rows[0]?.perPerson ?? 0,
    valid: true,
  }
}