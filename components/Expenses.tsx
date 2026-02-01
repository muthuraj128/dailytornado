import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Wallet, TrendingUp, TrendingDown, Plus, CreditCard, DollarSign, PieChart as PieChartIcon, Trash2, X, Landmark, Tag, Check, ArrowUpDown, Camera, Loader2, Upload } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Account, Transaction, AccountType, TransactionType } from '../types';
import { getAccounts, getTransactions, addTransaction, addAccount, deleteTransaction } from '../services/storageService';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants';
import { analyzeBillImage } from '../services/aiService';

interface ExpensesProps {
  isFormOpen: boolean;
  setIsFormOpen: (isOpen: boolean) => void;
}

const ACCOUNT_COLORS = [
  { name: 'Blue', class: 'text-blue-400' },
  { name: 'Violet', class: 'text-accent' },
  { name: 'Emerald', class: 'text-emerald-400' },
  { name: 'Orange', class: 'text-orange-400' },
  { name: 'Pink', class: 'text-pink-400' },
  { name: 'Cyan', class: 'text-cyan-400' },
  { name: 'Red', class: 'text-red-400' },
  { name: 'Yellow', class: 'text-yellow-400' },
];

const Expenses: React.FC<ExpensesProps> = ({ isFormOpen, setIsFormOpen }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddAccount, setShowAddAccount] = useState(false);
  
  // Sorting State
  const [sortOption, setSortOption] = useState('date-desc');

  // Form State for Transaction
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txAccountId, setTxAccountId] = useState('');
  const [txCategory, setTxCategory] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State for Account
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accBalance, setAccBalance] = useState('');
  const [accColor, setAccColor] = useState(ACCOUNT_COLORS[0].class);

  useEffect(() => {
    loadData();
  }, []);

  // Set default account when opening form if none selected
  useEffect(() => {
    if (isFormOpen && !txAccountId && accounts.length > 0) {
      setTxAccountId(accounts[0].id);
      if (!txCategory) setTxCategory(EXPENSE_CATEGORIES[0]);
    }
  }, [isFormOpen, accounts, txAccountId, txCategory]);

  const loadData = () => {
    setAccounts(getAccounts());
    setTransactions(getTransactions());
  };

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  const monthlyFlow = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
      const d = new Date(t.timestamp);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
      }
    });

    return { income, expense };
  }, [transactions]);

  // Chart Data: Expenses by Category for Current Month
  const expenseStats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const stats: Record<string, number> = {};
    let total = 0;
    
    transactions.forEach(t => {
        const d = new Date(t.timestamp);
        if (t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            const cat = t.category || 'Other';
            stats[cat] = (stats[cat] || 0) + t.amount;
            total += t.amount;
        }
    });
    
    return Object.entries(stats)
        .map(([name, value]) => ({ name, value, percentage: (value / total) * 100 }))
        .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const sortedTransactions = useMemo(() => {
    const sorted = [...transactions];
    switch (sortOption) {
        case 'date-desc':
            return sorted.sort((a, b) => b.timestamp - a.timestamp);
        case 'date-asc':
            return sorted.sort((a, b) => a.timestamp - b.timestamp);
        case 'amount-desc':
            return sorted.sort((a, b) => b.amount - a.amount);
        case 'amount-asc':
            return sorted.sort((a, b) => a.amount - b.amount);
        case 'type-income':
            return sorted.sort((a, b) => {
                if (a.type === b.type) return b.timestamp - a.timestamp;
                return a.type === 'income' ? -1 : 1;
            });
        case 'type-expense':
            return sorted.sort((a, b) => {
                if (a.type === b.type) return b.timestamp - a.timestamp;
                return a.type === 'expense' ? -1 : 1;
            });
        default:
            return sorted;
    }
  }, [transactions, sortOption]);

  const CHART_COLORS = ['#8b5cf6', '#ec4899', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#64748b'];

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txTitle || !txAmount || !txAccountId) return;

    const newTx: Transaction = {
      id: Date.now().toString(),
      title: txTitle,
      amount: parseFloat(txAmount),
      type: txType,
      accountId: txAccountId,
      date: new Date().toISOString(),
      timestamp: Date.now(),
      category: txCategory || 'Other'
    };

    addTransaction(newTx);
    loadData();
    setIsFormOpen(false);
    setTxTitle('');
    setTxAmount('');
    setTxCategory('');
    setTxType('expense');
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName) return;

    const newAcc: Account = {
      id: Date.now().toString(),
      name: accName,
      type: accType,
      balance: parseFloat(accBalance) || 0,
      color: accColor
    };

    addAccount(newAcc);
    loadData();
    setShowAddAccount(false);
    setAccName('');
    setAccBalance('');
    setAccColor(ACCOUNT_COLORS[0].class);
  };

  const handleDeleteTx = (id: string) => {
    deleteTransaction(id);
    loadData();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        // Strip data:image/jpeg;base64, prefix
        const base64Data = result.split(',')[1];
        const mimeType = result.split(',')[0].split(':')[1].split(';')[0];
        
        const analysis = await analyzeBillImage(base64Data, mimeType);
        
        if (analysis) {
            setTxTitle(analysis.title);
            setTxAmount(analysis.amount.toString());
            if (analysis.category && EXPENSE_CATEGORIES.includes(analysis.category)) {
                setTxCategory(analysis.category);
            }
            setTxType('expense');
        }
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Analysis failed", error);
      setIsAnalyzing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const getAccountIcon = (type: AccountType) => {
    switch (type) {
      case 'cash': return <DollarSign size={18} />;
      case 'investment': return <TrendingUp size={18} />;
      case 'digital': return <Wallet size={18} />;
      default: return <Landmark size={18} />;
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-white mb-4">Finance & Assets</h2>

      {/* Overview Card */}
      <div className="bg-gradient-to-br from-obsidian-800 to-obsidian-900 p-6 rounded-2xl border border-obsidian-700 shadow-xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <PieChartIcon size={100} />
         </div>
         <div className="relative z-10">
           <p className="text-obsidian-400 text-xs uppercase tracking-wider font-semibold">Net Worth</p>
           <h3 className="text-4xl font-bold text-white mt-2">{formatCurrency(totalBalance)}</h3>
           
           <div className="flex gap-6 mt-6">
             <div>
                <div className="flex items-center text-success mb-1">
                   <div className="p-1 bg-success/20 rounded-full mr-2">
                     <TrendingUp size={12} />
                   </div>
                   <span className="text-xs font-medium">Income (Mo)</span>
                </div>
                <p className="text-lg font-semibold text-white">{formatCurrency(monthlyFlow.income)}</p>
             </div>
             <div>
                <div className="flex items-center text-danger mb-1">
                   <div className="p-1 bg-danger/20 rounded-full mr-2">
                     <TrendingDown size={12} />
                   </div>
                   <span className="text-xs font-medium">Expense (Mo)</span>
                </div>
                <p className="text-lg font-semibold text-white">{formatCurrency(monthlyFlow.expense)}</p>
             </div>
           </div>
         </div>
      </div>

      {/* Accounts List */}
      <div>
        <div className="flex items-center justify-between mb-3">
           <h3 className="font-semibold text-white">Accounts</h3>
           <button 
             onClick={() => setShowAddAccount(true)}
             className="text-xs text-accent hover:text-white transition-colors flex items-center"
           >
             <Plus size={14} className="mr-1" /> Add Account
           </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 snap-x">
           {accounts.map(acc => (
             <div key={acc.id} className="min-w-[160px] bg-obsidian-800 p-4 rounded-xl border border-obsidian-700 flex flex-col justify-between snap-center hover:border-obsidian-600 transition-colors">
                <div className="flex justify-between items-start mb-4">
                   <div className={`p-2 bg-obsidian-900 rounded-lg ${acc.color || 'text-white'}`}>
                      {getAccountIcon(acc.type)}
                   </div>
                   <span className="text-[10px] uppercase text-obsidian-500 font-bold tracking-wider">{acc.type}</span>
                </div>
                <div>
                   <p className="text-xs text-obsidian-300 truncate font-medium">{acc.name}</p>
                   <p className="text-lg font-bold text-white">{formatCurrency(acc.balance)}</p>
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* Monthly Spending Chart */}
      {expenseStats.length > 0 && (
          <div className="bg-obsidian-800 border border-obsidian-700 rounded-xl p-5 shadow-lg">
             <h3 className="text-lg font-semibold text-white mb-4">Monthly Spending</h3>
             <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-48 h-48 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={expenseStats}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {expenseStats.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} stroke="rgba(0,0,0,0.2)" />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex-1 w-full space-y-3">
                    {expenseStats.slice(0, 5).map((stat, index) => (
                        <div key={stat.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}></div>
                                <span className="text-sm text-obsidian-200">{stat.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-obsidian-400 font-medium">{Math.round(stat.percentage)}%</span>
                                <span className="text-sm font-semibold text-white">{formatCurrency(stat.value)}</span>
                            </div>
                        </div>
                    ))}
                    {expenseStats.length > 5 && (
                        <p className="text-xs text-center text-obsidian-500 mt-2 italic">
                            + {expenseStats.length - 5} other categories
                        </p>
                    )}
                </div>
             </div>
          </div>
      )}

      {/* Transactions List */}
      <div className="bg-obsidian-900 border border-obsidian-800 rounded-xl p-5 animate-fade-in">
         <div className="flex items-center justify-between mb-4 border-b border-obsidian-800 pb-2">
            <div className="flex items-center gap-2">
                <h4 className="text-obsidian-400 text-xs uppercase tracking-wider font-semibold">Transactions</h4>
                <div className="relative group">
                    <select
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value)}
                        className="bg-obsidian-800 text-xs text-obsidian-400 border border-obsidian-700 rounded-md py-1 pl-2 pr-6 appearance-none focus:outline-none focus:border-accent cursor-pointer hover:text-white transition-colors"
                    >
                        <option value="date-desc">Newest</option>
                        <option value="date-asc">Oldest</option>
                        <option value="amount-desc">High Amount</option>
                        <option value="amount-asc">Low Amount</option>
                        <option value="type-income">Income</option>
                        <option value="type-expense">Expenses</option>
                    </select>
                    <div className="absolute right-1.5 top-1/2 transform -translate-y-1/2 pointer-events-none text-obsidian-500">
                        <ArrowUpDown size={10} />
                    </div>
                </div>
            </div>
            <button 
             onClick={() => {
                setTxAccountId(accounts[0]?.id || '');
                setTxType('expense');
                setTxCategory(EXPENSE_CATEGORIES[0]);
                setIsFormOpen(true);
             }}
             className="bg-obsidian-800 hover:bg-obsidian-700 text-white p-1.5 rounded-lg transition-colors"
            >
               <Plus size={16} />
            </button>
         </div>

         <div className="space-y-3">
            {sortedTransactions.length === 0 ? (
                <p className="text-center text-obsidian-500 text-sm py-4">No transactions found.</p>
            ) : (
                sortedTransactions.slice(0, 10).map(tx => {
                    const account = accounts.find(a => a.id === tx.accountId);
                    return (
                        <div key={tx.id} className="flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-full ${tx.type === 'income' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                                    {tx.type === 'income' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                </div>
                                <div>
                                    <p className="text-sm text-white font-medium">{tx.title}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] bg-obsidian-800 text-obsidian-400 px-1.5 py-0.5 rounded border border-obsidian-700">
                                        {tx.category || 'Other'}
                                      </span>
                                      <span className="text-xs text-obsidian-500">
                                        {new Date(tx.timestamp).toLocaleDateString()}
                                      </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right flex items-center gap-3">
                                <div className="flex flex-col items-end">
                                    <span className={`font-semibold text-sm ${tx.type === 'income' ? 'text-success' : 'text-white'}`}>
                                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </span>
                                    <span className="text-[10px] text-obsidian-500">{account?.name}</span>
                                </div>
                                <button 
                                  onClick={() => handleDeleteTx(tx.id)}
                                  className="text-obsidian-600 hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
                                >
                                   <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    );
                })
            )}
         </div>
      </div>

      {/* Add Transaction Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-obsidian-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
           <div className="w-full sm:max-w-md bg-obsidian-900 border-t sm:border border-obsidian-700 sm:rounded-2xl p-6 shadow-2xl animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold text-white">Add Transaction</h3>
                 <button onClick={() => setIsFormOpen(false)}><X className="text-obsidian-400" /></button>
              </div>

              {/* Scan Bill Button */}
              <div className="mb-4">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAnalyzing}
                    className="w-full bg-obsidian-800 hover:bg-obsidian-700 border border-obsidian-700 text-accent font-medium py-3 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                        <>
                            <Loader2 size={18} className="mr-2 animate-spin" /> Analyzing Receipt...
                        </>
                    ) : (
                        <>
                            <Camera size={18} className="mr-2" /> Scan Bill with AI
                        </>
                    )}
                  </button>
              </div>

              <form onSubmit={handleAddTransaction} className="space-y-4">
                 <div className="flex gap-2 p-1 bg-obsidian-800 rounded-lg">
                    <button 
                       type="button" 
                       onClick={() => { setTxType('expense'); setTxCategory(EXPENSE_CATEGORIES[0]); }}
                       className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${txType === 'expense' ? 'bg-danger text-white shadow' : 'text-obsidian-400 hover:text-white'}`}
                    >
                       Expense
                    </button>
                    <button 
                       type="button" 
                       onClick={() => { setTxType('income'); setTxCategory(INCOME_CATEGORIES[0]); }}
                       className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${txType === 'income' ? 'bg-success text-obsidian-900 shadow' : 'text-obsidian-400 hover:text-white'}`}
                    >
                       Income
                    </button>
                 </div>
                 
                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Amount</label>
                    <div className="relative mt-1">
                       <DollarSign size={16} className="absolute left-3 top-3 text-obsidian-500" />
                       <input 
                         type="number" step="0.01" 
                         value={txAmount} onChange={e => setTxAmount(e.target.value)}
                         className="w-full bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 pl-9 pr-4 text-white focus:outline-none focus:border-accent"
                         placeholder="0.00"
                       />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-obsidian-400 font-semibold uppercase">Title</label>
                        <input 
                        type="text" 
                        value={txTitle} onChange={e => setTxTitle(e.target.value)}
                        className="w-full mt-1 bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-accent"
                        placeholder={txType === 'expense' ? 'e.g. Groceries' : 'e.g. Salary'}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-obsidian-400 font-semibold uppercase">Category</label>
                        <div className="relative mt-1">
                             <Tag size={16} className="absolute left-3 top-3 text-obsidian-500" />
                            <select 
                                value={txCategory} 
                                onChange={e => setTxCategory(e.target.value)}
                                className="w-full bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 pl-9 pr-4 text-white focus:outline-none focus:border-accent appearance-none"
                            >
                                {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                 </div>

                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Account</label>
                    <select 
                      value={txAccountId} onChange={e => setTxAccountId(e.target.value)}
                      className="w-full mt-1 bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-accent appearance-none"
                    >
                       <option value="" disabled>Select Account</option>
                       {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                 </div>

                 <button type="submit" className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3 rounded-xl mt-4">
                    Save Transaction
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* Add Account Modal */}
      {showAddAccount && (
        <div className="fixed inset-0 z-50 bg-obsidian-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
           <div className="w-full sm:max-w-md bg-obsidian-900 border-t sm:border border-obsidian-700 sm:rounded-2xl p-6 shadow-2xl animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold text-white">Add Account</h3>
                 <button onClick={() => setShowAddAccount(false)}><X className="text-obsidian-400" /></button>
              </div>
              <form onSubmit={handleAddAccount} className="space-y-4">
                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Account Name</label>
                    <input 
                      type="text" 
                      value={accName} onChange={e => setAccName(e.target.value)}
                      className="w-full mt-1 bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-accent"
                      placeholder="e.g. Savings"
                    />
                 </div>
                 
                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Type</label>
                    <select 
                      value={accType} onChange={e => setAccType(e.target.value as AccountType)}
                      className="w-full mt-1 bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-accent"
                    >
                       <option value="bank">Bank</option>
                       <option value="cash">Cash</option>
                       <option value="investment">Investment</option>
                       <option value="digital">Digital Wallet</option>
                    </select>
                 </div>

                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Current Balance</label>
                    <div className="relative mt-1">
                       <DollarSign size={16} className="absolute left-3 top-3 text-obsidian-500" />
                       <input 
                         type="number" step="0.01" 
                         value={accBalance} onChange={e => setAccBalance(e.target.value)}
                         className="w-full bg-obsidian-800 border border-obsidian-700 rounded-lg py-2.5 pl-9 pr-4 text-white focus:outline-none focus:border-accent"
                         placeholder="0.00"
                       />
                    </div>
                 </div>

                 {/* Color Selection */}
                 <div>
                    <label className="text-xs text-obsidian-400 font-semibold uppercase">Account Color</label>
                    <div className="flex gap-3 mt-2 overflow-x-auto pb-2 scrollbar-hide">
                       {ACCOUNT_COLORS.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setAccColor(c.class)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all border-2 flex-shrink-0 ${accColor === c.class ? 'border-white scale-110' : 'border-transparent opacity-70 hover:opacity-100'}`}
                            title={c.name}
                          >
                            <div className={`w-7 h-7 rounded-full shadow-sm ${c.class.replace('text-', 'bg-')}`}></div>
                          </button>
                       ))}
                    </div>
                 </div>

                 <button type="submit" className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3 rounded-xl mt-4">
                    Create Account
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;