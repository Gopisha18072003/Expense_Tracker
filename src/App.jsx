import React, { useState, useEffect, useRef } from 'react';
import TopHeader from './components/TopHeader';
import BottomNav from './components/BottomNav';
import DashboardView from './components/views/DashboardView';
import AnalyticsView from './components/views/AnalyticsView';
import ProfileView from './components/views/ProfileView';
import ChatView from './components/views/ChatView';
import SmsView from './components/views/SmsView';
import SettingsView from './components/views/SettingsView';
import InvestmentModal from './components/modals/InvestmentModal';
import ReviewModal from './components/modals/ReviewModal';
import { DEFAULT_CATEGORIES, DEFAULT_INVESTMENTS, DEFAULT_MESSAGES, DEFAULT_SMS_INPUT } from './data/defaultState';

export default function App() {
  // Navigation & History State
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'analytics' | 'chat' | 'sms' | 'settings' | 'profile'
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
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [tempKey, setTempKey] = useState(apiKey);
  const [aiModel, setAiModel] = useState(() => localStorage.getItem('gemini_model') || 'gemini-1.5-flash');

  // Baseline Financials
  const [startingBalance, setStartingBalance] = useState(() => {
    const saved = localStorage.getItem('app_starting_balance');
    return saved ? parseFloat(saved) : 0;
  });
  const FIXED_OBLIGATIONS = 0;

  // 1 & 2. DYNAMIC INVESTMENTS (Add, Remove, Edit via Modal)
  const [investments, setInvestments] = useState(() => {
    const saved = localStorage.getItem('app_investments_list');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingInvestment, setEditingInvestment] = useState(null); // Modal state for editing name/desc

  // 3. Transactions with Payment Method & Bank
  const [paymentFilter, setPaymentFilter] = useState('ALL'); // 'ALL' | 'UPI' | 'CC'
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('app_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  // Living Expense Categories
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('app_categories');
    return saved ? JSON.parse(saved) : {
      groceries: { name: 'Groceries & Essentials', allocated: 0, spent: 0, color: '#10b981', border: 'border-emerald-500/30' },
      dining: { name: 'Dining & Delivery', allocated: 0, spent: 0, color: '#f59e0b', border: 'border-amber-500/30' },
      commute: { name: 'Transit & Fuel', allocated: 0, spent: 0, color: '#3b82f6', border: 'border-blue-500/30' },
      utilities: { name: 'Bills & Utilities', allocated: 0, spent: 0, color: '#8b5cf6', border: 'border-indigo-500/30' },
      discretionary: { name: 'Discretionary / Misc', allocated: 0, spent: 0, color: '#ec4899', border: 'border-fuchsia-500/30' },
    };
  });

  // Bank SMS Queue
  const [smsQueue, setSmsQueue] = useState(() => {
    const saved = localStorage.getItem('app_sms_queue');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeNotification, setActiveNotification] = useState(null);
  const [activeReviewItem, setActiveReviewItem] = useState(null);

  // AI & Chat State
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hello! I'm your Copilot. Ask me to shift funds, audit high-spend areas, or analyze savings potential." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState(() => {
    const saved = localStorage.getItem('ai_audit_cache');
    return saved ? JSON.parse(saved) : null;
  });
  const [isGeneratingAudit, setIsGeneratingAudit] = useState(false);

  // Sync to Storage
  useEffect(() => { localStorage.setItem('user_profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('app_starting_balance', startingBalance.toString()); }, [startingBalance]);
  useEffect(() => { localStorage.setItem('app_investments_list', JSON.stringify(investments)); }, [investments]);
  useEffect(() => { localStorage.setItem('app_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('app_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('app_sms_queue', JSON.stringify(smsQueue)); }, [smsQueue]);

  // Derived Totals
  const totalInvestments = investments.reduce((acc, curr) => acc + (parseFloat(curr.target) || 0), 0);
  const totalFlexibleBudget = Math.max(0, startingBalance - FIXED_OBLIGATIONS - totalInvestments);
  const totalLivingSpent = Object.values(categories).reduce((acc, c) => acc + (parseFloat(c.spent) || 0), 0);
  const remainingCashInPocket = totalFlexibleBudget - totalLivingSpent;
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

  const handleBackAction = () => {
    if (editingInvestment) {
      setEditingInvestment(null);
      return;
    }
    if (activeReviewItem) {
      setActiveReviewItem(null);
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
      } catch (e) { console.log('Exit'); }
    } else {
      lastBackPressRef.current = now;
      setExitToast(true);
      setTimeout(() => setExitToast(false), 2000);
    }
  };

  useEffect(() => {
    let capListenerHandle = null;
    const setupBack = async () => {
      try {
        const { App: CapApp } = await import('@capacitor/app');
        capListenerHandle = await CapApp.addListener('backButton', handleBackAction);
      } catch (e) {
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
  }, [activeTab, activeReviewItem, editingInvestment, navHistory]);

  useEffect(() => {
    const handleNativeBankSms = (event) => {
      const { body, sender } = event.detail || {};
      if (body) {
        console.log('Native bank SMS captured from:', sender, body);
        receiveIncomingSms(body);
      }
    };

    window.addEventListener('nativeBankSms', handleNativeBankSms);
    return () => window.removeEventListener('nativeBankSms', handleNativeBankSms);
  }, []);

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
      const { isNew, ...newPlan } = editingInvestment;
      setInvestments(prev => [...prev, newPlan]);
    } else {
      // Update existing item
      setInvestments(prev => prev.map(inv => inv.id === editingInvestment.id ? editingInvestment : inv));
    }
    setEditingInvestment(null);
  };

  // -------------------------------------------------------------
  // BANK SMS PARSER WITH CC vs UPI & BANK DETECTION
  // -------------------------------------------------------------
  const parseSmsString = (rawText) => {
    const amtMatch = rawText.match(/(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i);
    const amount = amtMatch ? parseFloat(amtMatch[1].replace(/,/g, '')) : 0;
    const lower = rawText.toLowerCase();

    // Mode detection
    const isCC = lower.includes('credit card') || lower.includes('card ending') || lower.includes('cc') || lower.includes('limit');
    const mode = isCC ? 'CREDIT_CARD' : 'UPI';

    // Bank detection
    let bank = 'Bank A/c';
    if (lower.includes('hdfc')) bank = isCC ? 'HDFC CC' : 'HDFC Bank';
    else if (lower.includes('sbi')) bank = isCC ? 'SBI Card' : 'SBI';
    else if (lower.includes('icici')) bank = isCC ? 'ICICI CC' : 'ICICI Bank';
    else if (lower.includes('axis')) bank = isCC ? 'Axis CC' : 'Axis Bank';
    else if (lower.includes('kotak')) bank = 'Kotak Bank';

    const isCredit = lower.includes('credited') || lower.includes('received') || lower.includes('deposited');
    let creditSubtype = null;
    let detectedCategory = 'discretionary';
    let merchant = 'Direct Merchant';

    if (isCredit) {
      if (lower.includes('salary') || lower.includes('payroll')) {
        creditSubtype = 'SALARY';
        merchant = 'Monthly Salary';
      } else {
        creditSubtype = 'NORMAL';
        merchant = 'Direct Credit';
      }
    } else {
      if (lower.includes('swiggy') || lower.includes('zomato')) { detectedCategory = 'dining'; merchant = 'Food & Dining'; }
      else if (lower.includes('blinkit') || lower.includes('zepto') || lower.includes('instamart')) { detectedCategory = 'groceries'; merchant = 'Quick Groceries'; }
      else if (lower.includes('uber') || lower.includes('ola') || lower.includes('fuel')) { detectedCategory = 'commute'; merchant = 'Travel & Fuel'; }
      else if (lower.includes('bill') || lower.includes('jio') || lower.includes('airtel')) { detectedCategory = 'utilities'; merchant = 'Utility Bill'; }
    }

    return {
      id: Date.now() + Math.random().toString(36).substr(2, 4),
      raw: rawText,
      amount,
      type: isCredit ? 'CREDIT' : 'DEBIT',
      mode,
      bank,
      creditSubtype,
      category: isCredit ? 'income' : detectedCategory,
      merchant,
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    };
  };

  const receiveIncomingSms = (rawText) => {
    const parsed = parseSmsString(rawText);
    setSmsQueue(prev => [parsed, ...prev]);
    setActiveNotification(parsed);
    setTimeout(() => setActiveNotification(null), 5000);
  };

  const confirmQueueItem = (item, chosenCategory) => {
    if (item.type === 'CREDIT') {
      setStartingBalance(prev => prev + item.amount);
      setTransactions(prev => [{
        id: Date.now(),
        desc: item.merchant,
        amount: item.amount,
        type: 'CREDIT',
        mode: item.mode,
        bank: item.bank,
        category: 'income',
        date: item.date
      }, ...prev]);
    } else {
      const finalCat = chosenCategory || item.category;
      setCategories(prev => ({
        ...prev,
        [finalCat]: { ...prev[finalCat], spent: (prev[finalCat].spent || 0) + item.amount }
      }));
      setTransactions(prev => [{
        id: Date.now(),
        desc: item.merchant,
        amount: item.amount,
        type: 'DEBIT',
        mode: item.mode,
        bank: item.bank,
        category: finalCat,
        date: item.date
      }, ...prev]);
    }

    setSmsQueue(prev => prev.filter(q => q.id !== item.id));
    setActiveReviewItem(null);
  };

  // Export handlers
  const exportToExcelCsv = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'FINANCIAL STATEMENT & MONTHLY REPORT\n';
    csvContent += `Generated For,${profile.name}\n\n`;
    csvContent += 'DATE,DESCRIPTION,MODE,BANK,TYPE,AMOUNT\n';
    transactions.forEach(t => {
      csvContent += `"${t.date}","${t.desc}","${t.mode}","${t.bank}","${t.type}",${t.amount}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Monthly_Report_${profile.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printMonthlyReport = () => {
    // Generates a clean printable HTML report and triggers auto-download
    const htmlReport = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Monthly Financial Statement - ${profile.name}</title>
        <style>
          body { font-family: sans-serif; padding: 24px; color: #111; }
          h1 { margin-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; font-size: 13px; }
          th { background: #f2f2f2; }
          .summary { margin-top: 16px; line-height: 1.6; }
        </style>
      </head>
      <body>
        <h1>Monthly Financial Statement</h1>
        <p><strong>Account:</strong> ${profile.name} | <strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
        <div class="summary">
          <p><strong>Total Income:</strong> ₹${startingBalance}</p>
          <p><strong>Fixed Obligations:</strong> ₹${FIXED_OBLIGATIONS}</p>
          <p><strong>Total Investments:</strong> ₹${totalInvestments}</p>
          <p><strong>Flexible Living Budget:</strong> ₹${totalFlexibleBudget}</p>
          <p><strong>Total Spent:</strong> ₹${totalLivingSpent}</p>
          <p><strong>Liquid Balance Left:</strong> ₹${remainingCashInPocket}</p>
        </div>
        <h3>Transactions Log</h3>
        <table>
          <thead>
            <tr><th>Date</th><th>Description</th><th>Mode</th><th>Bank</th><th>Type</th><th>Amount (₹)</th></tr>
          </thead>
          <tbody>
            ${transactions.map(t => `
              <tr>
                <td>${t.date}</td>
                <td>${t.desc}</td>
                <td>${t.mode}</td>
                <td>${t.bank}</td>
                <td>${t.type}</td>
                <td>₹${t.amount}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([htmlReport], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Monthly_Report_${profile.name.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // AI Spending Audit
  const generateAiSpendingAudit = async () => {
    const cleanKey = (apiKey || '').trim();
    if (!cleanKey) {
      alert('Please save your Gemini API key in Settings first.');
      navigateToTab('settings');
      return;
    }

    setIsGeneratingAudit(true);
    try {
      const prompt = `Perform a high-precision personal finance diagnosis on my budget:
- Monthly Income: ₹${startingBalance}
- Fixed Obligations: ₹${FIXED_OBLIGATIONS}
- Monthly Investments: ₹${totalInvestments} (${JSON.stringify(investments)})
- Flexible Living Budget: ₹${totalFlexibleBudget}
- Current Living Spends: ${JSON.stringify(categories)}
- Recent Transactions: ${JSON.stringify(transactions)}

Provide concise output formatted in JSON:
{
  "leak_alert": "One key area consuming too much money",
  "recommended_savings": "Exact amount in ₹ and where to trim it",
  "action_tip": "Concrete saving action for the upcoming week"
}`;

      const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${aiModel}:generateContent?key=${cleanKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: 300,
            temperature: 0.2
          }
        })
      });

      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
      setAiAuditReport(parsed);
      localStorage.setItem('ai_audit_cache', JSON.stringify(parsed));
    } catch (err) {
      alert(`AI Audit Failed: ${err.message}`);
    }
    setIsGeneratingAudit(false);
  };

  // Chat agent
  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setIsThinking(true);

    const cleanKey = (apiKey || '').trim();
    if (!cleanKey) {
      setMessages(prev => [...prev, { sender: 'ai', text: "Please enter your Gemini API key in Settings." }]);
      setIsThinking(false);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${aiModel}:generateContent?key=${cleanKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: userText }] }],
          systemInstruction: {
            parts: [{
              text: `You are an automated budget manager. 
Current Categories: ${JSON.stringify(categories)}. 
Investments: ${JSON.stringify(investments)}.
Available flexible living cash: ₹${remainingCashInPocket}.
Respond ONLY in valid JSON:
{"action":"SHIFT"|"LOG"|"REPLY","from":"dining","to":"groceries","amount":0,"message":"Short response"}`
            }]
          },
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: 250,
            temperature: 0.2
          }
        })
      });

      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const parsed = JSON.parse(data.candidates[0].content.parts[0].text);

      if (parsed.action === 'SHIFT' && parsed.from && parsed.to && parsed.amount) {
        setCategories(prev => ({
          ...prev,
          [parsed.from]: { ...prev[parsed.from], allocated: prev[parsed.from].allocated - parsed.amount },
          [parsed.to]: { ...prev[parsed.to], allocated: prev[parsed.to].allocated + parsed.amount }
        }));
      } else if (parsed.action === 'LOG' && parsed.to && parsed.amount) {
        setCategories(prev => ({
          ...prev,
          [parsed.to]: { ...prev[parsed.to], spent: prev[parsed.to].spent + parsed.amount }
        }));
      }

      setMessages(prev => [...prev, { sender: 'ai', text: parsed.message }]);
    } catch (err) {
      if (err.name === 'AbortError') {
        setMessages(prev => [...prev, { sender: 'ai', text: 'The AI response took too long. Please try again.' }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: `API Error: ${err.message.slice(0, 80)}` }]);
      }
    } finally {
      clearTimeout(timeoutId);
      setIsThinking(false);
    }
  };

  const saveSettings = () => {
    const trimmedKey = (tempKey || '').trim();
    localStorage.setItem('gemini_api_key', trimmedKey);
    localStorage.setItem('gemini_model', aiModel);
    setApiKey(trimmedKey);
    alert('Settings Saved!');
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

        {activeNotification && (
          <div className="fixed top-4 left-4 right-4 max-w-md mx-auto z-50 animate-in slide-in-from-top duration-300">
            <div className="bg-[#121622]/95 backdrop-blur-xl border border-emerald-500/40 p-3.5 rounded-2xl flex items-center justify-between shadow-2xl">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${activeNotification.type === 'CREDIT' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                  {activeNotification.type === 'CREDIT' ? '+' : '-'}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">
                    {activeNotification.type === 'CREDIT' ? 'Credit Received' : 'Debit Detected'}: <span className="font-bold text-white">₹{activeNotification.amount}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">{activeNotification.bank} ({activeNotification.mode}) • Queued</p>
                </div>
              </div>
              <button onClick={() => { setActiveReviewItem(activeNotification); setActiveNotification(null); }} className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs">Review</button>
            </div>
          </div>
        )}

        <TopHeader activeTab={activeTab} profile={profile} navigateToTab={navigateToTab} handleBackAction={handleBackAction} smsQueue={smsQueue} />

        <main className="flex-1 overflow-y-auto px-4 py-2 space-y-4 pb-32">
          {activeTab === 'dashboard' && (
            <DashboardView
              categories={categories}
              setCategories={setCategories}
              investments={investments}
              setInvestments={setInvestments}
              setEditingInvestment={setEditingInvestment}
              paymentFilter={paymentFilter}
              setPaymentFilter={setPaymentFilter}
              transactions={transactions}
              handleAddInvestment={handleAddInvestment}
              handleRemoveInvestment={handleRemoveInvestment}
              totalInvestments={totalInvestments}
              totalFlexibleBudget={totalFlexibleBudget}
              remainingCashInPocket={remainingCashInPocket}
              FIXED_OBLIGATIONS={FIXED_OBLIGATIONS}
              totalCcSpentAllBanks={totalCcSpentAllBanks}
              ccSpendsByBank={ccSpendsByBank}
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

          {activeTab === 'profile' && (
            <ProfileView profile={profile} setProfile={setProfile} fileInputRef={fileInputRef} exportToExcelCsv={exportToExcelCsv} printMonthlyReport={printMonthlyReport} />
          )}

          {activeTab === 'chat' && (
            <ChatView messages={messages} chatInput={chatInput} setChatInput={setChatInput} isThinking={isThinking} handleSendChat={handleSendChat} />
          )}

          {activeTab === 'sms' && (
            <SmsView smsQueue={smsQueue} setSmsQueue={setSmsQueue} setActiveReviewItem={setActiveReviewItem} />
          )}

          {activeTab === 'settings' && (
            <SettingsView tempKey={tempKey} setTempKey={setTempKey} aiModel={aiModel} setAiModel={setAiModel} saveSettings={saveSettings} />
          )}
        </main>

        <InvestmentModal editingInvestment={editingInvestment} setEditingInvestment={setEditingInvestment} handleSaveInvestmentEdit={handleSaveInvestmentEdit} />
        <ReviewModal activeReviewItem={activeReviewItem} categories={categories} setActiveReviewItem={setActiveReviewItem} confirmQueueItem={confirmQueueItem} />
        <BottomNav activeTab={activeTab} navigateToTab={navigateToTab} smsQueue={smsQueue} />
      </div>
    </div>
  );
}