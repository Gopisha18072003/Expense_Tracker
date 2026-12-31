const toAmount = value => Math.max(0, Number(value) || 0);
const monthOf = date => String(date || '').slice(0, 7);
const normalizeCardName = value => String(value || 'Other card').trim().toLowerCase() || 'other card';

export function calculateFinancialSummary({
  investments = [], savingsDeposits = [], startingBalance = 0, fixedObligations = 0,
  monthlySavingsTarget = 0, categories = {}, dailyExpenses = [], creditCardPayments = [],
  currentDate = new Date(),
}) {
  const localDate = new Date(currentDate.getTime() - currentDate.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const currentMonth = monthOf(localDate);
  const totalInvestments = investments.reduce((sum, item) => sum + (Number(item.target) || 0), 0);
  const totalSavingsDeposited = savingsDeposits.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const currentMonthSavings = savingsDeposits.filter(item => monthOf(item.date) === currentMonth).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const totalFlexibleBudget = Math.max(0, Number(startingBalance) - Number(fixedObligations) - totalInvestments - Number(monthlySavingsTarget));
  const totalLivingSpent = Object.values(categories).reduce((sum, item) => sum + (Number(item.spent) || 0), 0);
  const totalCcPurchases = dailyExpenses.filter(item => monthOf(item.date) === currentMonth && item.paymentMethod === 'CREDIT_CARD').reduce((sum, item) => sum + toAmount(item.amount), 0);
  const currentMonthCcPayments = creditCardPayments.filter(item => monthOf(item.date) === currentMonth).reduce((sum, item) => sum + toAmount(item.amount), 0);

  const cardDisplayNames = {};
  const cardPurchases = dailyExpenses.reduce((totals, item) => {
    if (item.paymentMethod !== 'CREDIT_CARD') return totals;
    const key = normalizeCardName(item.cardName);
    cardDisplayNames[key] = String(item.cardName || 'Other card').trim() || 'Other card';
    totals[key] = (totals[key] || 0) + toAmount(item.amount);
    return totals;
  }, {});
  const cardRepayments = creditCardPayments.reduce((totals, item) => {
    const key = normalizeCardName(item.cardName);
    cardDisplayNames[key] = cardDisplayNames[key] || String(item.cardName || 'Other card').trim() || 'Other card';
    totals[key] = (totals[key] || 0) + toAmount(item.amount);
    return totals;
  }, {});
  const ccOutstandingByCard = Object.fromEntries(Object.keys(cardPurchases).map(key => [
    cardDisplayNames[key], Math.max(0, cardPurchases[key] - (cardRepayments[key] || 0)),
  ]));
  const creditCardOutstanding = Object.values(ccOutstandingByCard).reduce((sum, amount) => sum + amount, 0);
  const cashPaidLivingExpenses = Math.max(0, totalLivingSpent - totalCcPurchases);
  const remainingBudget = totalFlexibleBudget - totalLivingSpent;
  const remainingCashInPocket = Number(startingBalance) - Number(fixedObligations) - totalInvestments - currentMonthSavings - cashPaidLivingExpenses - currentMonthCcPayments;

  return {
    currentMonth, totalInvestments, totalSavingsDeposited, currentMonthSavings, totalFlexibleBudget,
    totalLivingSpent, totalCcPurchases, currentMonthCcPayments, ccOutstandingByCard,
    creditCardOutstanding, cashPaidLivingExpenses, remainingBudget, remainingCashInPocket,
  };
}

export function recalculateCategorySpending(categories, expenses, categoryKeys) {
  const next = { ...categories };
  for (const key of new Set(categoryKeys)) {
    if (!next[key]) continue;
    const tracked = expenses.filter(item => item.category === key).reduce((sum, item) => sum + toAmount(item.amount), 0);
    const manualSpent = toAmount(next[key].manualSpent);
    next[key] = { ...next[key], manualSpent, spent: manualSpent + tracked };
  }
  return next;
}
