import React, { useState, useEffect, useRef, useCallback } from 'react';
import TopHeader from './components/TopHeader';
import BottomNav from './components/BottomNav';
import DashboardView from './components/views/DashboardView';
import AnalyticsView from './components/views/AnalyticsView';
import DailyExpensesView from './components/views/DailyExpensesView';
import SavingsView from './components/views/SavingsView';
import ProfileView from './components/views/ProfileView';
import ChatView from './components/views/ChatView';
import SettingsView from './components/views/SettingsView';
import InvestmentModal from './components/modals/InvestmentModal';
import { calculateFinancialSummary } from './utils/financeCalculations';

const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
const SUPPORTED_GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

const getLocalMonthKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

export default function App() {
  // Navigation & History State
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | analytics | chat | settings | profile
  const [navHistory, setNavHistory] = useState(['dashboard']);
  const [exitToast, setExitToast] = useState(false);
  const lastBackPressRef = useRef(0);

  // User Profile State
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('user_profile');
    return saved ? JSON.parse(saved) : { name: 'Your Name', photo: null };
  });
  const fileInputRef = useRef(null);

  // Configuration State
  const [apiBaseUrl, setApiBaseUrl] = useState(() =>
    localStorage.getItem('app_api_base_url') || import.meta.env.VITE_API_BASE_URL || ''
  );
  const [aiModel, setAiModel] = useState(() => {
    const savedModel = localStorage.getItem('gemini_model');
    return SUPPORTED_GEMINI_MODELS.includes(savedModel) ? savedModel : DEFAULT_GEMINI_MODEL;
  });

  // Baseline Financials
  const [startingBalance, setStartingBalance] = useState(() => {
    const saved = localStorage.getItem('app_starting_balance');
    return saved ? parseFloat(saved) : 0;
  });
  const [fixedObligations, setFixedObligations] = useState(() => {
    const saved = localStorage.getItem('app_fixed_obligations');
    return saved ? parseFloat(saved) : 0;
  });
  const [monthlySavingsTarget, setMonthlySavingsTarget] = useState(() => Number(localStorage.getItem('app_monthly_savings_target')) || 0);
  const [savingsDeposits, setSavingsDeposits] = useState(() => { const saved = localStorage.getItem('app_savings_deposits'); return saved ? JSON.parse(saved) : []; });
  const [creditCardPayments, setCreditCardPayments] = useState(() => { const saved = localStorage.getItem('app_credit_card_payments'); return saved ? JSON.parse(saved) : []; });

  // 1 & 2. DYNAMIC INVESTMENTS (Add, Remove, Edit via Modal)
  const [investments, setInvestments] = useState(() => {
    const saved = localStorage.getItem('app_investments_list');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingInvestment, setEditingInvestment] = useState(null); // Modal state for editing name/desc

  // 3. Transactions with Payment Method & Bank
  const [paymentFilter, setPaymentFilter] = useState('ALL'); // 'ALL' | 'UPI' | 'CC'
  const [transactions] = useState(() => {
    const saved = localStorage.getItem('app_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [dailyExpenses, setDailyExpenses] = useState(() => {
    const saved = localStorage.getItem('app_daily_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentMonthKey, setCurrentMonthKey] = useState(() => getLocalMonthKey());
  useEffect(() => {
    let cancelled = false;
    let resumeListener = null;

    // Re-check the local calendar month while open, when the page becomes visible,
    // and when the native Android app resumes after being backgrounded.
    const refreshMonth = () => {
      const nextMonth = getLocalMonthKey();
      setCurrentMonthKey(previousMonth => previousMonth === nextMonth ? previousMonth : nextMonth);
    };

    const intervalId = window.setInterval(refreshMonth, 60_000);
    window.addEventListener('focus', refreshMonth);
    document.addEventListener('visibilitychange', refreshMonth);

    const registerNativeResumeListener = async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        const listener = await CapApp.addListener('resume', refreshMonth);
        if (cancelled) {
          await listener.remove();
        } else {
          resumeListener = listener;
        }
      } catch {
        // Browser builds do not expose the native Capacitor App plugin.
      }
    };

    registerNativeResumeListener();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshMonth);
      document.removeEventListener('visibilitychange', refreshMonth);
      resumeListener?.remove();
    };
  }, []);

  // Category allocations persist as monthly budgets; spending is scoped to the current month.
  const [categories, setCategories] = useState(() => {
    const defaults = {
      groceries: { name: 'Groceries & Essentials', allocated: 0, spent: 0, manualSpent: 0, color: '#10b981', border: 'border-emerald-500/30' },
      dining: { name: 'Dining & Delivery', allocated: 0, spent: 0, manualSpent: 0, color: '#f59e0b', border: 'border-amber-500/30' },
      commute: { name: 'Transit & Fuel', allocated: 0, spent: 0, manualSpent: 0, color: '#3b82f6', border: 'border-blue-500/30' },
      utilities: { name: 'Bills & Utilities', allocated: 0, spent: 0, manualSpent: 0, color: '#8b5cf6', border: 'border-indigo-500/30' },
      discretionary: { name: 'Discretionary / Misc', allocated: 0, spent: 0, manualSpent: 0, color: '#ec4899', border: 'border-fuchsia-500/30' },
    };
    const saved = localStorage.getItem('app_categories');
    if (!saved) return defaults;

    const savedCategories = JSON.parse(saved);
    const monthKey = getLocalMonthKey();
    const expenseTotals = dailyExpenses.reduce((totals, expense) => {
      if (String(expense?.date || '').slice(0, 7) === monthKey && expense.category && Number.isFinite(Number(expense.amount)) && Number(expense.amount) > 0) totals[expense.category] = (totals[expense.category] || 0) + Number(expense.amount);
      return totals;
    }, {});
    let savedMonthlyLedger = {};
    try { savedMonthlyLedger = JSON.parse(localStorage.getItem('app_monthly_manual_spending') || '{}') || {}; } catch { savedMonthlyLedger = {}; }

    return Object.fromEntries(Object.entries({ ...defaults, ...savedCategories }).map(([key, category]) => {
      const trackedExpenses = expenseTotals[key] || 0;
      const legacySpent = Number(category.spent) || 0;
      const hasMonthLedger = Object.prototype.hasOwnProperty.call(savedMonthlyLedger[monthKey] || {}, key);
      const manualSpent = hasMonthLedger ? Math.max(0, Number(savedMonthlyLedger[monthKey][key]) || 0) : (Number.isFinite(Number(category.manualSpent)) ? Math.max(0, Number(category.manualSpent)) : Math.max(0, legacySpent - trackedExpenses));
      return [key, { ...category, manualSpent, spent: manualSpent + trackedExpenses }];
    }));
  });


  // Monthly manual spending ledger. Each month retains its own manual adjustments.
  const [monthlyManualSpending, setMonthlyManualSpending] = useState(() => {
    const saved = localStorage.getItem('app_monthly_manual_spending');
    if (saved) { try { return JSON.parse(saved) || {}; } catch { return {}; } }
    const monthKey = getLocalMonthKey();
    return { [monthKey]: Object.fromEntries(Object.entries(categories).map(([key, category]) => [key, Math.max(0, Number(category.manualSpent) || 0)])) };
  });
  // AI & Chat State
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hello! I'm your Copilot. Ask me to shift funds, audit high-spend areas, or analyze savings potential." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [backendStatus, setBackendStatus] = useState('');
  const [isCheckingBackend, setIsCheckingBackend] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState(() => {
    const saved = localStorage.getItem('ai_audit_cache');
    return saved ? JSON.parse(saved) : null;
  });
  const [isGeneratingAudit, setIsGeneratingAudit] = useState(false);

  // Sync to Storage
  useEffect(() => { localStorage.setItem('user_profile', JSON.stringify(profile)); }, [profile]);
  // Remove legacy client-side Gemini credentials from previous app versions.
  useEffect(() => { localStorage.removeItem('gemini_api_key'); }, []);
  useEffect(() => { localStorage.setItem('app_starting_balance', startingBalance.toString()); }, [startingBalance]);
  useEffect(() => { localStorage.setItem('app_fixed_obligations', fixedObligations.toString()); }, [fixedObligations]);
  useEffect(() => { localStorage.setItem('app_monthly_savings_target', monthlySavingsTarget.toString()); }, [monthlySavingsTarget]);
  useEffect(() => { localStorage.setItem('app_savings_deposits', JSON.stringify(savingsDeposits)); }, [savingsDeposits]);
  useEffect(() => { localStorage.setItem('app_credit_card_payments', JSON.stringify(creditCardPayments)); }, [creditCardPayments]);
  useEffect(() => { localStorage.setItem('app_investments_list', JSON.stringify(investments)); }, [investments]);
  useEffect(() => { localStorage.setItem('app_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => {
    const trackedByCategory = dailyExpenses.reduce((totals, expense) => {
      if (String(expense?.date || '').slice(0, 7) === currentMonthKey && categories[expense.category]) totals[expense.category] = (totals[expense.category] || 0) + Math.max(0, Number(expense.amount) || 0);
      return totals;
    }, {});
    const manualForMonth = monthlyManualSpending[currentMonthKey] || {};
    setCategories(previous => {
      let changed = false;
      const next = Object.fromEntries(Object.entries(previous).map(([key, category]) => {
        const manualSpent = Math.max(0, Number(manualForMonth[key]) || 0);
        const spent = manualSpent + (trackedByCategory[key] || 0);
        if (Number(category.manualSpent || 0) !== manualSpent || Number(category.spent || 0) !== spent) changed = true;
        return [key, { ...category, manualSpent, spent }];
      }));
      return changed ? next : previous;
    });
  }, [currentMonthKey, dailyExpenses, monthlyManualSpending]);
  useEffect(() => { localStorage.setItem('app_monthly_manual_spending', JSON.stringify(monthlyManualSpending)); }, [monthlyManualSpending]);
  useEffect(() => { localStorage.setItem('app_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('app_daily_expenses', JSON.stringify(dailyExpenses)); }, [dailyExpenses]);
  // Clear queue data saved by older versions; this app no longer reads or captures SMS.
  useEffect(() => { localStorage.removeItem('app_sms_queue'); }, []);

  // All dashboard, analytics, and AI-facing financial totals come from one calculation layer.
  const {
    totalInvestments, totalSavingsDeposited, currentMonthSavings,
    totalFlexibleBudget, totalLivingSpent, currentMonthCcPayments,
    ccOutstandingByCard, creditCardOutstanding, cashPaidLivingExpenses,
    remainingBudget, remainingCashInPocket,
  } = calculateFinancialSummary({
    investments, savingsDeposits, startingBalance, fixedObligations,
    monthlySavingsTarget, categories, dailyExpenses, creditCardPayments,
  });
  const updateStartingBalanceFromPool = (pool) => { setStartingBalance(pool + fixedObligations + totalInvestments + monthlySavingsTarget); };
  const updateStartingBalanceFromLiquid = (liquid) => { setStartingBalance(Math.max(0, liquid + fixedObligations + totalInvestments + currentMonthSavings + cashPaidLivingExpenses + currentMonthCcPayments)); };

  const handleAddDailyExpense = (expense) => {
    const amount = Number(expense?.amount);
    if (!expense?.id || !categories[expense.category] || !Number.isFinite(amount) || amount <= 0) return;

    const normalizedExpense = { ...expense, amount, paymentMethod: expense.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'CASH', cardName: expense.paymentMethod === 'CREDIT_CARD' ? String(expense.cardName || 'Other card').trim().slice(0, 50) : '' };
    setDailyExpenses(prev => [normalizedExpense, ...prev]);
  };

  const handleAddCreditCardPayment = (payment) => {
    const amount = Number(payment?.amount); const cardName = String(payment?.cardName || '').trim();
    if (!Number.isFinite(amount) || amount <= 0 || !cardName) return;
    const normalizeCardName = (value) => String(value || 'Other card').trim().toLowerCase() || 'other card';
    const cardKey = normalizeCardName(cardName);
    const outstanding = dailyExpenses.filter(item => item.paymentMethod === 'CREDIT_CARD' && normalizeCardName(item.cardName) === cardKey).reduce((sum, item) => sum + Math.max(0, Number(item.amount) || 0), 0) - creditCardPayments.filter(item => normalizeCardName(item.cardName) === cardKey).reduce((sum, item) => sum + Math.max(0, Number(item.amount) || 0), 0);
    if (amount > Math.max(0, outstanding)) { alert(`Payment exceeds this card's outstanding balance of ₹${Math.max(0, outstanding).toLocaleString('en-IN')}.`); return; }
    setCreditCardPayments(prev => [{ id: `cc_payment_${Date.now()}`, amount, cardName: cardName.slice(0, 50), date: payment.date || new Date().toISOString().slice(0, 10) }, ...prev]);
  };

  const handleUpdateDailyExpense = (expense) => {
    const amount = Number(expense?.amount);
    if (!expense?.id || !categories[expense.category] || !Number.isFinite(amount) || amount <= 0 || !expense.description?.trim() || !expense.date) return;
    const existing = dailyExpenses.find(item => item.id === expense.id);
    if (!existing) return;

    const normalizedExpense = {
      ...existing,
      ...expense,
      description: expense.description.trim(),
      amount,
      paymentMethod: expense.paymentMethod === 'CREDIT_CARD' ? 'CREDIT_CARD' : 'CASH',
      cardName: expense.paymentMethod === 'CREDIT_CARD' ? String(expense.cardName || 'Other card').trim().slice(0, 50) : '',
    };
    const nextExpenses = dailyExpenses.map(item => item.id === expense.id ? normalizedExpense : item);
    setDailyExpenses(nextExpenses);
  };

  const handleDeleteDailyExpense = (expense) => {
    if (!expense?.id || !dailyExpenses.some(item => item.id === expense.id)) return;
    const remainingExpenses = dailyExpenses.filter(item => item.id !== expense.id);
    setDailyExpenses(remainingExpenses);
  };

  const updateCategorySpent = (categoryKey, requestedAmount) => {
    const trackedExpenses = dailyExpenses
      .filter(expense => expense.category === categoryKey && String(expense.date || '').slice(0, 7) === currentMonthKey)
      .reduce((total, expense) => total + (Number(expense.amount) || 0), 0);
    const totalSpent = Math.max(trackedExpenses, Number(requestedAmount) || 0);

    const currentCategory = categories[categoryKey];
    if (!currentCategory) return;
    const nextManualSpent = totalSpent - trackedExpenses;
    setMonthlyManualSpending(current => ({ ...current, [currentMonthKey]: { ...(current[currentMonthKey] || {}), [categoryKey]: nextManualSpent } }));
    setCategories(prev => ({
      ...prev,
      [categoryKey]: { ...prev[categoryKey], manualSpent: nextManualSpent, spent: totalSpent },
    }));
  };

const ccSpendsByBank = transactions
    .filter(t => t.mode === 'CREDIT_CARD' && t.type === 'DEBIT')
    .reduce((acc, t) => {
      const bankName = t.bank || 'Other CC';
      acc[bankName] = (acc[bankName] || 0) + (parseFloat(t.amount) || 0);
      return acc;
    }, {});

  const totalCcSpentAllBanks = Object.values(ccSpendsByBank).reduce((sum, amt) => sum + amt, 0);
  // -------------------------------------------------------------
  // BACK BUTTON LOGIC
  // -------------------------------------------------------------
  const navigateToTab = (tab) => {
    if (tab === activeTab) return;
    setNavHistory(prev => [...prev, tab]);
    setActiveTab(tab);
  };

  const handleBackAction = useCallback(() => {
    if (editingInvestment) {
      setEditingInvestment(null);
      return;
    }
    if (activeTab !== 'dashboard') {
      if (navHistory.length > 1) {
        const updated = [...navHistory];
        updated.pop();
        setActiveTab(updated[updated.length - 1] || 'dashboard');
        setNavHistory(updated);
      } else {
        setActiveTab('dashboard');
        setNavHistory(['dashboard']);
      }
      return;
    }

    const now = Date.now();
    if (now - lastBackPressRef.current < 2000) {
      try {
        import('@capacitor/app').then(({ App: CapApp }) => CapApp.exitApp());
      } catch { console.log('Exit'); }
    } else {
      lastBackPressRef.current = now;
      setExitToast(true);
      setTimeout(() => setExitToast(false), 2000);
    }
  }, [activeTab, editingInvestment, navHistory]);

  useEffect(() => {
    let capListenerHandle = null;
    const setupBack = async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        capListenerHandle = await CapApp.addListener('backButton', handleBackAction);
      } catch {
        const popHandler = (ev) => {
          ev.preventDefault();
          handleBackAction();
          window.history.pushState(null, '', window.location.pathname);
        };
        window.history.pushState(null, '', window.location.pathname);
        window.addEventListener('popstate', popHandler);
        return () => window.removeEventListener('popstate', popHandler);
      }
    };
    setupBack();
    return () => { if (capListenerHandle?.remove) capListenerHandle.remove(); };
  }, [handleBackAction]);

  // Photo Upload Handler
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Add / Remove Investments with Clean State & Confirmation
  const handleAddInvestment = () => {
    // Only prepare draft in modal; do NOT push to investments array yet (Fixes Bug #2)
    setEditingInvestment({
      id: `inv_${Date.now()}`,
      name: '',
      desc: '',
      target: 1000,
      type: 'SIP',
      isNew: true
    });
  };

  const handleRemoveInvestment = (id, name) => {
    // Confirmation popup before deletion (#1)
    const confirmed = window.confirm(`Are you sure you want to delete "${name || 'this investment'}"?`);
    if (confirmed) {
      setInvestments(prev => prev.filter(inv => inv.id !== id));
    }
  };

  const handleSaveInvestmentEdit = () => {
    if (!editingInvestment) return;
    if (!editingInvestment.name.trim()) {
      alert('Please enter a name for the investment plan.');
      return;
    }

    if (editingInvestment.isNew) {
      // Append only on clicking 'Save Changes'
      const newPlan = { ...editingInvestment };
      delete newPlan.isNew;
      setInvestments(prev => [...prev, newPlan]);
    } else {
      // Update existing item
      setInvestments(prev => prev.map(inv => inv.id === editingInvestment.id ? editingInvestment : inv));
    }
    setEditingInvestment(null);
  };

  // Shared download helper. Keep Blob URLs alive long enough for mobile browsers/WebViews to start the download.
  const downloadFile = (content, mimeType, fileName) => {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    if (typeof window === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) {
      alert('Downloads are not supported in this environment.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  // Export the selected month's summary, category totals, and individual recorded expenses.
  const exportToExcelCsv = (monthKey, summary) => {
    if (!/^\d{4}-\d{2}$/.test(String(monthKey || '')) || !summary) return;
    const quote = value => {
      let cell = String(value ?? '');
      // Prevent spreadsheet formula execution for text cells.
      if (/^[\s]*[=+@]/.test(cell)) cell = `'${cell}`;
      return '"' + cell.replace(/"/g, '""') + '"';
    };
    const rows = [
      ['Monthly Summary', monthKey],
      ['Total Expenses', summary.total],
      ['Recorded Expenses', summary.trackedTotal],
      ['Manually Adjusted Spending', summary.manualTotal],
      ['Cash Expenses', summary.cash],
      ['Credit Card Purchases', summary.card],
      ['Savings Deposited', summary.savings],
      ['Credit Card Repayments', summary.repayments],
      [],
      ['Category', 'Recorded', 'Manual Adjustment', 'Total'],
      ...(summary.categories || []).map(item => [item.key, item.tracked, item.manual, item.total]),
      [],
      ['Date', 'Description', 'Category', 'Payment Method', 'Amount'],
      ...(summary.expenses || []).map(item => [
        item.date,
        item.description || item.note || 'Daily expense',
        item.category,
        item.paymentMethod || 'CASH',
        item.amount,
      ]),
    ];
    const csv = '\uFEFF' + rows.map(row => row.map(quote).join(',')).join('\r\n');
    downloadFile(csv, 'text/csv;charset=utf-8;', `Monthly_Summary_${monthKey}.csv`);
  };

  // Download a self-contained HTML report that can also be printed/saved as PDF by the user.
  const printMonthlyReport = (monthKey, summary) => {
    if (!/^\d{4}-\d{2}$/.test(String(monthKey || '')) || !summary) return;
    const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[char]));
    const money = value => `₹${(Number(value) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
    const categoryRows = (summary.categories || []).map(item => `
      <tr><td>${safe(item.key)}</td><td>${money(item.tracked)}</td><td>${money(item.manual)}</td><td>${money(item.total)}</td></tr>
    `).join('');
    const expenseRows = (summary.expenses || []).map(item => `
      <tr><td>${safe(item.date)}</td><td>${safe(item.description || item.note || 'Daily expense')}</td><td>${safe(item.category)}</td><td>${safe(item.paymentMethod || 'CASH')}</td><td class="amount">${money(item.amount)}</td></tr>
    `).join('');
    const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monthly Expense Summary - ${safe(monthKey)}</title>
<style>
  *{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:28px;color:#172033;background:#fff}
  h1{margin:0 0 6px;font-size:25px}.muted{color:#64748b;font-size:13px}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:22px 0}
  .metric{padding:13px;border:1px solid #dbe2ea;border-radius:9px}.metric span{display:block;color:#64748b;font-size:12px;margin-bottom:7px}.metric strong{font-size:18px}
  h2{font-size:17px;margin:26px 0 8px}table{width:100%;border-collapse:collapse;margin-top:10px}
  th,td{padding:9px;border:1px solid #dbe2ea;text-align:left;font-size:12px;overflow-wrap:anywhere}
  th{background:#f1f5f9}.amount{text-align:right;white-space:nowrap}
  .empty{color:#64748b;text-align:center;padding:18px}
  @media(max-width:520px){body{padding:16px}.grid{grid-template-columns:1fr 1fr}th,td{padding:6px;font-size:11px}}
  @media print{body{padding:0}.metric,table{break-inside:avoid}h2{break-after:avoid}}
</style></head><body>
<h1>Monthly Expense Summary</h1><p class="muted">${safe(monthKey)} · Prepared for ${safe(profile.name)}</p>
<div class="grid">
  <div class="metric"><span>Total expenses</span><strong>${money(summary.total)}</strong></div>
  <div class="metric"><span>Recorded expenses</span><strong>${money(summary.trackedTotal)}</strong></div>
  <div class="metric"><span>Manual adjustments</span><strong>${money(summary.manualTotal)}</strong></div>
  <div class="metric"><span>Savings deposited</span><strong>${money(summary.savings)}</strong></div>
  <div class="metric"><span>Cash expenses</span><strong>${money(summary.cash)}</strong></div>
  <div class="metric"><span>Card purchases</span><strong>${money(summary.card)}</strong></div>
  <div class="metric"><span>Card repayments</span><strong>${money(summary.repayments)}</strong></div>
</div>
<h2>Category breakdown</h2><table><thead><tr><th>Category</th><th>Recorded</th><th>Manual</th><th>Total</th></tr></thead>
<tbody>${categoryRows || '<tr><td class="empty" colspan="4">No category data for this month</td></tr>'}</tbody></table>
<h2>Recorded expenses</h2><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Payment</th><th>Amount</th></tr></thead>
<tbody>${expenseRows || '<tr><td class="empty" colspan="5">No recorded expenses for this month</td></tr>'}</tbody></table>
</body></html>`;
    downloadFile(html, 'text/html;charset=utf-8;', `Monthly_Summary_${monthKey}.html`);
  };

  const buildAiContext = () => ({
    app: {
      name: 'Expense Tracker',
      purpose: 'Personal monthly budget, daily expense, transaction and investment tracker',
      currentDate: (() => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; })(),
      currency: 'INR',
      profile: { name: profile.name },
      capabilities: [
        'Set a category monthly allocated budget',
        'Move allocated budget between categories',
        'Record and delete daily expenses',
        'Set starting balance and fixed obligations',
        'Create, update and delete investment plans',
        'Set monthly savings targets and record savings deposits',
        'Record credit-card purchases and repayments',
        'Review dashboard, spending and transactions',
      ],
      rules: [
        'Daily expense records update category spending automatically.',
        'Investment target amounts and monthly savings target reduce the flexible living budget.',
        'Credit-card purchases count as expenses immediately and increase card outstanding.',
        'Credit-card repayments reduce cash and card outstanding but are not counted as a second expense.',
        'Savings deposits increase saved balance and reduce cash.',
        'Category spent includes tracked expenses and any manually entered spending.',
        'Transactions are imported/recorded app data and are read-only to this assistant.',
      ],
    },
    profile: { name: profile.name },
    startingBalance,
    fixedObligations,
    totalInvestments,
    monthlySavingsTarget,
    totalSavingsDeposited,
    savingsDeposits: savingsDeposits.slice(0, 50),
    creditCardOutstanding,
    creditCardPayments: creditCardPayments.slice(0, 50),
    totalFlexibleBudget,
    totalLivingSpent,
    remainingCashInPocket,
    categories,
    dailyExpenses: dailyExpenses.slice(0, 50),
    investments: investments.slice(0, 30),
    transactions: transactions.slice(0, 50),
    counts: {
      categories: Object.keys(categories).length,
      dailyExpenses: dailyExpenses.length,
      investments: investments.length,
      transactions: transactions.length,
    },
  });

  const getApiUrl = (path) => `${apiBaseUrl.trim().replace(/\/+$/, '')}${path}`;

  const testBackendConnection = async () => {
    setIsCheckingBackend(true);
    setBackendStatus('');
    try {
      const response = await fetch(getApiUrl('/api/health'));
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Backend health check failed.');
      setBackendStatus(data.aiConfigured
        ? 'Connected. Gemini API key is configured on the server.'
        : 'Backend is online, but GEMINI_API_KEY is not configured on the server.');
    } catch (error) {
      setBackendStatus(`Connection failed: ${error.message}`);
    } finally {
      setIsCheckingBackend(false);
    }
  };

  // AI Spending Audit
  const generateAiSpendingAudit = async () => {
    setIsGeneratingAudit(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30_000);
      let res;
      try {
        res = await fetch(getApiUrl('/api/ai/audit'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ model: aiModel, context: buildAiContext() }),
        });
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'AI audit request failed.');
      const parsed = data;
      setAiAuditReport(parsed);
      localStorage.setItem('ai_audit_cache', JSON.stringify(parsed));
    } catch (err) {
      alert(`AI Audit Failed: ${err.name === 'AbortError' ? 'The request timed out. Please try again.' : err.message}`);
    } finally {
      setIsGeneratingAudit(false);
    }
  };

  // The AI can only propose typed actions. Nothing is changed until the user confirms.
  const handleSendChat = async () => {
    if (!chatInput.trim() || isThinking) return;
    const userText = chatInput.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsThinking(true);
    setPendingAction(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30_000);
    try {
      const res = await fetch(getApiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ message: userText, model: aiModel, context: buildAiContext() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'AI chat request failed.');
      const responseMessage = typeof data.message === 'string' && data.message.trim()
        ? data.message.trim()
        : 'I could not understand the AI response. Please try again.';

      if (!data.action || data.action.type === 'REPLY') {
        setMessages(prev => [...prev, { sender: 'ai', text: responseMessage }]);
      } else {
        const action = data.action;
        const amount = Number(action.amount);
        const validCategory = key => Object.prototype.hasOwnProperty.call(categories, key);
        let valid = true;
        let preview = '';

        switch (action.type) {
          case 'SET_BUDGET':
            valid = validCategory(action.category) && Number.isFinite(amount) && amount >= 0;
            preview = valid ? `Set ${categories[action.category].name} budget to ₹${amount.toLocaleString('en-IN')}.` : '';
            break;
          case 'SET_SALARY_BUDGET': {
            const keys = Object.keys(categories);
            const allocations = action.allocations;
            const allocationKeys = allocations && typeof allocations === 'object' && !Array.isArray(allocations) ? Object.keys(allocations) : [];
            const salary = Number(action.salary);
            const available = Math.max(0, salary - fixedObligations - totalInvestments - monthlySavingsTarget);
            const allValid = keys.length > 0 && allocationKeys.length === keys.length
              && keys.every(key => allocationKeys.includes(key) && Number.isFinite(Number(allocations[key])) && Number(allocations[key]) >= 0);
            const total = allValid ? keys.reduce((sum, key) => sum + Number(allocations[key]), 0) : NaN;
            valid = Number.isFinite(salary) && salary >= 0 && allValid && Math.abs(total - available) <= 1;
            preview = valid ? `Set monthly income to ₹${salary.toLocaleString('en-IN')} and allocate ₹${total.toLocaleString('en-IN')} across all categories.` : '';
            break;
          }
          case 'SHIFT':
            valid = validCategory(action.from) && validCategory(action.to) && action.from !== action.to
              && Number.isFinite(amount) && amount > 0 && amount <= Number(categories[action.from]?.allocated || 0);
            preview = valid ? `Move ₹${amount.toLocaleString('en-IN')} from ${categories[action.from].name} to ${categories[action.to].name}.` : '';
            break;
          case 'LOG':
            valid = validCategory(action.category) && Number.isFinite(amount) && amount > 0
              && typeof action.description === 'string' && action.description.trim().length > 0;
            preview = valid ? `Record “${action.description}” for ₹${amount.toLocaleString('en-IN')} under ${categories[action.category].name}.` : '';
            break;
          case 'SET_FIXED_OBLIGATION':
            valid = Number.isFinite(amount) && amount >= 0;
            preview = valid ? `Set fixed obligations to ₹${amount.toLocaleString('en-IN')}.` : '';
            break;
          case 'SET_STARTING_BALANCE':
            valid = Number.isFinite(amount) && amount >= 0;
            preview = valid ? `Set starting balance to ₹${amount.toLocaleString('en-IN')}.` : '';
            break;
          case 'ADD_INVESTMENT':
            valid = typeof action.name === 'string' && action.name.trim().length > 0 && Number.isFinite(amount) && amount >= 0;
            preview = valid ? `Add investment plan “${action.name}” with a monthly target of ₹${amount.toLocaleString('en-IN')}.` : '';
            break;
          case 'UPDATE_INVESTMENT': {
            const current = investments.find(item => item.id === action.id);
            valid = Boolean(current) && (action.name === undefined || typeof action.name === 'string')
              && (action.description === undefined || typeof action.description === 'string')
              && (action.amount === undefined || (Number.isFinite(amount) && amount >= 0));
            preview = valid ? [
              `Update investment “${current.name}”.`,
              action.name !== undefined ? `Name: ${action.name}.` : '',
              action.description !== undefined ? `Description: ${action.description}.` : '',
              action.amount !== undefined ? `Monthly target: ₹${amount.toLocaleString('en-IN')}.` : '',
            ].filter(Boolean).join(' ') : '';
            break;
          }
          case 'DELETE_INVESTMENT': {
            const current = investments.find(item => item.id === action.id);
            valid = Boolean(current);
            preview = valid ? `Delete investment plan “${current.name}”.` : '';
            break;
          }
          case 'DELETE_EXPENSE': {
            const current = dailyExpenses.find(item => item.id === action.id);
            valid = Boolean(current);
            preview = valid ? `Delete expense “${current.description}” for ₹${Number(current.amount).toLocaleString('en-IN')}.` : '';
            break;
          }
          default:
            valid = false;
        }

        if (!valid) {
          setMessages(prev => [...prev, { sender: 'ai', text: 'I could not prepare that change because its details do not match the current app data. Nothing was changed. Please clarify the request.' }]);
        } else {
          setPendingAction({ action, preview, allocations: action.type === 'SET_SALARY_BUDGET' ? action.allocations : null });
          setMessages(prev => [...prev, { sender: 'ai', text: responseMessage }]);
        }
      }
    } catch (err) {
      const message = err.name === 'AbortError'
        ? 'The AI response took too long. Please try again.'
        : `API Error: ${String(err.message || 'Request failed').slice(0, 100)}`;
      setMessages(prev => [...prev, { sender: 'ai', text: message }]);
    } finally {
      clearTimeout(timeoutId);
      setIsThinking(false);
    }
  };

  const confirmPendingAction = () => {
    if (!pendingAction) return;
    const action = pendingAction.action;
    const amount = Number(action.amount);
    const categoryExists = key => Object.prototype.hasOwnProperty.call(categories, key);
    const investmentExists = id => investments.some(item => item.id === id);
    const expenseExists = id => dailyExpenses.some(item => item.id === id);
    let stillValid = true;
    if (action.type === 'SET_BUDGET') stillValid = categoryExists(action.category) && Number.isFinite(amount) && amount >= 0;
    if (action.type === 'SET_SALARY_BUDGET') {
      const keys = Object.keys(categories);
      const allocations = action.allocations;
      const allocationKeys = allocations && typeof allocations === 'object' && !Array.isArray(allocations) ? Object.keys(allocations) : [];
      const salary = Number(action.salary);
      const available = Math.max(0, salary - fixedObligations - totalInvestments - monthlySavingsTarget);
      const allValid = allocationKeys.length === keys.length
        && keys.every(key => allocationKeys.includes(key) && Number.isFinite(Number(allocations[key])) && Number(allocations[key]) >= 0);
      const total = allValid ? keys.reduce((sum, key) => sum + Number(allocations[key]), 0) : NaN;
      stillValid = Number.isFinite(salary) && salary >= 0 && allValid && Math.abs(total - available) <= 1;
    }
    if (action.type === 'SHIFT') stillValid = categoryExists(action.from) && categoryExists(action.to)
      && action.from !== action.to && Number.isFinite(amount) && amount > 0
      && amount <= Number(categories[action.from]?.allocated || 0);
    if (action.type === 'LOG') stillValid = categoryExists(action.category) && Number.isFinite(amount) && amount > 0
      && typeof action.description === 'string' && action.description.trim().length > 0;
    if (['SET_FIXED_OBLIGATION', 'SET_STARTING_BALANCE'].includes(action.type)) stillValid = Number.isFinite(amount) && amount >= 0;
    if (action.type === 'ADD_INVESTMENT') stillValid = typeof action.name === 'string' && action.name.trim().length > 0
      && Number.isFinite(amount) && amount >= 0;
    if (action.type === 'UPDATE_INVESTMENT') stillValid = investmentExists(action.id)
      && (action.name === undefined || (typeof action.name === 'string' && action.name.trim().length > 0))
      && (action.description === undefined || typeof action.description === 'string')
      && (action.amount === undefined || (Number.isFinite(amount) && amount >= 0));
    if (action.type === 'DELETE_INVESTMENT') stillValid = investmentExists(action.id);
    if (action.type === 'DELETE_EXPENSE') stillValid = expenseExists(action.id);
    if (!stillValid) {
      setPendingAction(null);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Your app data changed after I prepared that proposal, so I cancelled it. Please ask me again to get an up-to-date proposal.' }]);
      return;
    }
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    switch (action.type) {
      case 'SET_SALARY_BUDGET':
        setStartingBalance(Number(action.salary));
        setCategories(prev => Object.fromEntries(Object.entries(prev).map(([key, category]) => [
          key, { ...category, allocated: Number(action.allocations[key]) },
        ])));
        break;
      case 'SET_BUDGET':
        setCategories(prev => prev[action.category]
          ? { ...prev, [action.category]: { ...prev[action.category], allocated: amount } }
          : prev);
        break;
      case 'SHIFT':
        setCategories(prev => {
          const source = prev[action.from];
          const target = prev[action.to];
          if (!source || !target || action.from === action.to || amount <= 0 || amount > Number(source.allocated || 0)) return prev;
          return {
            ...prev,
            [action.from]: { ...source, allocated: Number(source.allocated || 0) - amount },
            [action.to]: { ...target, allocated: Number(target.allocated || 0) + amount },
          };
        });
        break;
      case 'LOG':
        handleAddDailyExpense({
          id: `expense_ai_${Date.now()}`,
          description: action.description.trim().slice(0, 120),
          amount,
          category: action.category,
          date: localDate,
        });
        break;
      case 'SET_FIXED_OBLIGATION':
        setFixedObligations(amount);
        break;
      case 'SET_STARTING_BALANCE':
        setStartingBalance(amount);
        break;
      case 'ADD_INVESTMENT':
        setInvestments(prev => [...prev, {
          id: `inv_ai_${Date.now()}`,
          name: action.name.trim().slice(0, 80),
          desc: String(action.description || 'Added by AI assistant').slice(0, 120),
          target: amount,
          type: String(action.investmentType || 'SIP').slice(0, 30),
        }]);
        break;
      case 'UPDATE_INVESTMENT':
        setInvestments(prev => prev.map(item => item.id === action.id ? {
          ...item,
          ...(typeof action.name === 'string' ? { name: action.name.trim().slice(0, 80) } : {}),
          ...(typeof action.description === 'string' ? { desc: action.description.slice(0, 120) } : {}),
          ...(action.amount !== undefined ? { target: amount } : {}),
        } : item));
        break;
      case 'DELETE_INVESTMENT':
        setInvestments(prev => prev.filter(item => item.id !== action.id));
        break;
      case 'DELETE_EXPENSE': {
        const expense = dailyExpenses.find(item => item.id === action.id);
        if (expense) handleDeleteDailyExpense(expense);
        break;
      }
      default:
        setMessages(prev => [...prev, { sender: 'ai', text: 'This action is no longer supported. No changes were made.' }]);
        setPendingAction(null);
        return;
    }

    setPendingAction(null);
    setMessages(prev => [...prev, { sender: 'ai', text: 'Confirmed. The change has been applied to your Expense Tracker.' }]);
  };

  const rejectPendingAction = () => {
    if (!pendingAction) return;
    setPendingAction(null);
    setMessages(prev => [...prev, { sender: 'ai', text: 'Cancelled. Nothing was changed.' }]);
  };

  const saveSettings = () => {
    const trimmedBaseUrl = (apiBaseUrl || '').trim().replace(/\/+$/, '');
    if (trimmedBaseUrl) {
      try {
        const parsedUrl = new URL(trimmedBaseUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('Invalid protocol');
      } catch {
        alert('Please enter a valid backend URL, including https:// or http://.');
        return;
      }
    }
    localStorage.setItem('app_api_base_url', trimmedBaseUrl);
    localStorage.setItem('gemini_model', aiModel);
    localStorage.removeItem('gemini_api_key');
    setApiBaseUrl(trimmedBaseUrl);
    alert('Backend settings saved!');
  };

  const filteredTransactions = transactions.filter(t => {
    if (paymentFilter === 'ALL') return true;
    if (paymentFilter === 'UPI') return t.mode === 'UPI';
    if (paymentFilter === 'CC') return t.mode === 'CREDIT_CARD';
    return true;
  });

  return (
    <div className="flex justify-center bg-[#05070d] min-h-screen text-slate-100 font-sans antialiased">
      <div className="w-full max-w-md bg-[#090c15] flex flex-col min-h-screen border-x border-slate-900 shadow-2xl relative overflow-hidden">
        <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />

        {exitToast && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-max animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="bg-[#121622]/95 border border-slate-700/80 backdrop-blur-xl text-slate-200 px-5 py-2.5 rounded-full text-xs font-medium shadow-[0_8px_30px_rgb(0,0,0,0.6)] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Press back again to exit
            </div>
          </div>
        )}

        <TopHeader activeTab={activeTab} profile={profile} navigateToTab={navigateToTab} handleBackAction={handleBackAction} />

        <main className="flex-1 overflow-y-auto px-4 py-2 space-y-4 pb-32">
          {activeTab === 'dashboard' && (
            <DashboardView
              categories={categories}
              setCategories={setCategories}
              updateCategorySpent={updateCategorySpent}
              investments={investments}
              setInvestments={setInvestments}
              setEditingInvestment={setEditingInvestment}
              paymentFilter={paymentFilter}
              setPaymentFilter={setPaymentFilter}
              handleAddInvestment={handleAddInvestment}
              handleRemoveInvestment={handleRemoveInvestment}
              totalInvestments={totalInvestments}
              totalFlexibleBudget={totalFlexibleBudget}
              remainingCashInPocket={remainingCashInPocket}
              fixedObligations={fixedObligations}
              setFixedObligations={setFixedObligations}
              updateStartingBalanceFromPool={updateStartingBalanceFromPool}
              updateStartingBalanceFromLiquid={updateStartingBalanceFromLiquid}
              totalCcSpentAllBanks={totalCcSpentAllBanks}
              ccSpendsByBank={ccSpendsByBank}
              creditCardOutstanding={creditCardOutstanding}
              monthlySavingsTarget={monthlySavingsTarget}
              totalSavingsDeposited={totalSavingsDeposited}
              filteredTransactions={filteredTransactions}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              categories={categories}
              totalLivingSpent={totalLivingSpent}
              aiAuditReport={aiAuditReport}
              isGeneratingAudit={isGeneratingAudit}
              generateAiSpendingAudit={generateAiSpendingAudit}
            />
          )}

          {activeTab === 'expenses' && (
            <DailyExpensesView categories={categories} expenses={dailyExpenses} onAddExpense={handleAddDailyExpense} onUpdateExpense={handleUpdateDailyExpense} onDeleteExpense={handleDeleteDailyExpense}
              creditCardOutstanding={creditCardOutstanding} ccOutstandingByCard={ccOutstandingByCard} creditCardPayments={creditCardPayments} onAddCreditCardPayment={handleAddCreditCardPayment} />
          )}
          {activeTab === 'savings' && (
            <SavingsView monthlySavingsTarget={monthlySavingsTarget} setMonthlySavingsTarget={setMonthlySavingsTarget} savingsDeposits={savingsDeposits}
              setSavingsDeposits={setSavingsDeposits} totalSavingsDeposited={totalSavingsDeposited} currentMonthSavings={currentMonthSavings} remainingBudget={remainingBudget} />
          )}

          {activeTab === 'profile' && (
            <ProfileView profile={profile} setProfile={setProfile} fileInputRef={fileInputRef} exportToExcelCsv={exportToExcelCsv} printMonthlyReport={printMonthlyReport} dailyExpenses={dailyExpenses} monthlyManualSpending={monthlyManualSpending} savingsDeposits={savingsDeposits} creditCardPayments={creditCardPayments} currentMonth={currentMonthKey} />
          )}

          {activeTab === 'chat' && (
            <ChatView messages={messages} chatInput={chatInput} setChatInput={setChatInput} isThinking={isThinking} handleSendChat={handleSendChat} pendingAction={pendingAction} onConfirmAction={confirmPendingAction} onCancelAction={rejectPendingAction} />
          )}


          {activeTab === 'settings' && (
            <SettingsView apiBaseUrl={apiBaseUrl} setApiBaseUrl={setApiBaseUrl} aiModel={aiModel} setAiModel={setAiModel} saveSettings={saveSettings} testBackendConnection={testBackendConnection} backendStatus={backendStatus} isCheckingBackend={isCheckingBackend} />
          )}
        </main>

        <InvestmentModal editingInvestment={editingInvestment} setEditingInvestment={setEditingInvestment} handleSaveInvestmentEdit={handleSaveInvestmentEdit} />
        <BottomNav activeTab={activeTab} navigateToTab={navigateToTab} />
      </div>
    </div>
  );
}