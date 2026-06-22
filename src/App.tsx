/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  CurrencyType,
  Transaction,
  PlannedExpense,
  Category,
  UserState
} from './types';
import {
  CURRENCIES,
  CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_PLANNED_EXPENSES,
  convertCurrency
} from './data';
import FinanceCharts from './components/FinanceCharts';
import {
  TrendingUp,
  TrendingDown,
  Coins,
  Plus,
  Minus,
  Search,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Filter,
  Sparkles,
  Download,
  Upload,
  Clock,
  Check,
  RotateCcw,
  Sun,
  Moon,
  Smartphone,
  CheckCircle,
  AlertCircle,
  Database,
  RefreshCw,
  Wallet,
  Settings,
  HelpCircle,
  Lightbulb,
  X,
  FileDown
} from 'lucide-react';

export default function App() {
  // --- STATE ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fi_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>(() => {
    const saved = localStorage.getItem('fi_planned_expenses');
    return saved ? JSON.parse(saved) : INITIAL_PLANNED_EXPENSES;
  });

  const [displayCurrency, setDisplayCurrency] = useState<CurrencyType>(() => {
    const saved = localStorage.getItem('fi_display_currency');
    return (saved as CurrencyType) || 'KZ';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('fi_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  // Filters state
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [quickFilter, setQuickFilter] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all');

  // Input states for adding new transactions
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txType, setTxType] = useState<'entrada' | 'saida'>('entrada');
  const [txValue, setTxValue] = useState('');
  const [txCurrency, setTxCurrency] = useState<CurrencyType>('KZ');
  const [txCategory, setTxCategory] = useState('Salário');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [txDescription, setTxDescription] = useState('');

  // Input states for planning a future expense
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planValue, setPlanValue] = useState('');
  const [planCurrency, setPlanCurrency] = useState<CurrencyType>('KZ');
  const [planCategory, setPlanCategory] = useState('Internet');
  const [planDate, setPlanDate] = useState(() => {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth.toISOString().split('T')[0];
  });

  // Info notification toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);
  
  // Sincronização indicator state
  const [syncState, setSyncState] = useState<'synced' | 'syncing'>('synced');

  // File import ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- ACTIONS ---
  // Sync transitions to localStorage
  useEffect(() => {
    localStorage.setItem('fi_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Sync planned expenses to localStorage
  useEffect(() => {
    localStorage.setItem('fi_planned_expenses', JSON.stringify(plannedExpenses));
  }, [plannedExpenses]);

  // Update theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('fi_theme', theme);
  }, [theme]);

  // Update default display currency
  useEffect(() => {
    localStorage.setItem('fi_display_currency', displayCurrency);
  }, [displayCurrency]);

  const triggerToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Trigger simulated offline synchronization
  const triggerSync = () => {
    setSyncState('syncing');
    setTimeout(() => {
      setSyncState('synced');
      triggerToast('Dados locais salvos offline & sincronizados com segurança!', 'success');
    }, 1200);
  };

  // Switch default input category list when category/transaction type changes
  useEffect(() => {
    const available = CATEGORIES.filter(c => c.type === txType);
    if (available.length > 0 && !available.some(a => a.name === txCategory)) {
      setTxCategory(available[0].name);
    }
  }, [txType]);

  // Handle register a new entrada/saída
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(txValue);
    if (isNaN(val) || val <= 0) {
      triggerToast('Por favor, informe um valor numérico válido maior que zero.', 'error');
      return;
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: txType,
      value: val,
      currency: txCurrency,
      date: txDate || new Date().toISOString().split('T')[0],
      category: txCategory,
      description: txDescription.trim() || `${txType === 'entrada' ? 'Entrada' : 'Saída'} manual`
    };

    setTransactions(prev => [newTx, ...prev]);
    setIsTxModalOpen(false);
    
    // Clear state
    setTxValue('');
    setTxDescription('');
    triggerToast(
      `Sucesso: ${txType === 'entrada' ? 'Receita' : 'Despesa'} de ${txCurrency} ${val.toLocaleString('pt-PT')} adicionada!`
    );
  };

  // Handle addition of planned expenses
  const handleAddPlannedExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(planValue);
    if (!planName.trim()) {
      triggerToast('O nome do planeamento é obrigatório.', 'error');
      return;
    }
    if (isNaN(val) || val <= 0) {
      triggerToast('O valor planeado deve ser válido maior que zero.', 'error');
      return;
    }

    const newPlan: PlannedExpense = {
      id: `plan-${Date.now()}`,
      name: planName.trim(),
      value: val,
      currency: planCurrency,
      date: planDate || new Date().toISOString().split('T')[0],
      category: planCategory,
      isCompleted: false
    };

    setPlannedExpenses(prev => [...prev, newPlan]);
    setIsPlanModalOpen(false);
    
    // Clear state
    setPlanName('');
    setPlanValue('');
    triggerToast(`Gasto planejado "${planName}" registado para o dia ${newPlan.date}!`, 'success');
  };

  // Remove a transaction
  const handleDeleteTransaction = (id: string) => {
    if (window.confirm('Tem certeza que deseja apagar permanentemente esta movimentação?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      triggerToast('Movimentação removida do histórico.', 'info');
    }
  };

  // Delete a planned expense
  const handleDeletePlannedExpense = (id: string) => {
    setPlannedExpenses(prev => prev.filter(p => p.id !== id));
    triggerToast('Planeamento removido.', 'info');
  };

  // Mark planned expense as completed (becomes an actual transaction and subtracts)
  const handleMarkPlanAsCompleted = (plan: PlannedExpense) => {
    // 1. Create matching real outflow transaction
    const companionTx: Transaction = {
      id: `tx-completed-${plan.id}`,
      type: 'saida',
      value: plan.value,
      currency: plan.currency,
      date: new Date().toISOString().split('T')[0],
      category: plan.category,
      description: `Gasto Planejado Atendido: ${plan.name}`
    };

    // 2. Insert into transactions
    setTransactions(prev => [companionTx, ...prev]);

    // 3. Mark plan as completed / delete it
    setPlannedExpenses(prev => prev.filter(p => p.id !== plan.id));

    triggerToast(`Efetivado! O gasto planejado "${plan.name}" foi registado como saída real de caixa.`, 'success');
  };

  // Reset to sample state data
  const handleResetData = () => {
    if (window.confirm('Isto redefinirá as movimentações para os dados iniciais de demonstração. Deseja prosseguir?')) {
      setTransactions(INITIAL_TRANSACTIONS);
      setPlannedExpenses(INITIAL_PLANNED_EXPENSES);
      setDisplayCurrency('KZ');
      triggerToast('Dados restaurados para o padrão com sucesso!', 'info');
    }
  };

  // Export full user database to JSON
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ transactions, plannedExpenses }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `finance_insight_bkp_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast('Cópia de segurança JSON exportada com sucesso!', 'success');
  };

  // Import users database from JSON
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (!e.target.files || e.target.files.length === 0) return;
    
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.transactions)) {
          setTransactions(parsed.transactions);
          if (Array.isArray(parsed.plannedExpenses)) {
            setPlannedExpenses(parsed.plannedExpenses);
          }
          triggerToast('Importação concluída! Dados financeiros atualizados.', 'success');
        } else {
          triggerToast('Ficheiro inválido. Certifique-se de carregar um backup compatível.', 'error');
        }
      } catch (err) {
        triggerToast('Falha na decodificação do arquivo JSON.', 'error');
      }
    };
    fileReader.readAsText(e.target.files[0]);
  };

  // --- CALCULATION SUITE ---
  const displaySymbol = CURRENCIES[displayCurrency].symbol;

  // Wallet balances (separate pockets for multi currencies)
  const getWalletBalance = (curr: CurrencyType): number => {
    const tIn = transactions.filter(t => t.currency === curr && t.type === 'entrada').reduce((sum, t) => sum + t.value, 0);
    const tOut = transactions.filter(t => t.currency === curr && t.type === 'saida').reduce((sum, t) => sum + t.value, 0);
    return tIn - tOut;
  };

  const walletBalances: Record<CurrencyType, number> = {
    KZ: getWalletBalance('KZ'),
    USD: getWalletBalance('USD'),
    EUR: getWalletBalance('EUR'),
    GBP: getWalletBalance('GBP')
  };

  // Combined totals in selected primary Display Currency
  const totalBalanceInDisplay = Object.entries(walletBalances).reduce(
    (acc, [curr, amt]) => acc + convertCurrency(amt, curr as CurrencyType, displayCurrency),
    0
  );

  const totalEntradasInDisplay = transactions
    .filter(t => t.type === 'entrada')
    .reduce((sum, t) => sum + convertCurrency(t.value, t.currency, displayCurrency), 0);

  const totalSaidasInDisplay = transactions
    .filter(t => t.type === 'saida')
    .reduce((sum, t) => sum + convertCurrency(t.value, t.currency, displayCurrency), 0);

  const totalPlannedInDisplay = plannedExpenses
    .reduce((sum, p) => sum + convertCurrency(p.value, p.currency, displayCurrency), 0);

  // Sobra final pós planejados
  const surplusInDisplay = totalBalanceInDisplay - totalPlannedInDisplay;

  // Check plan solvency indicator
  const isSolvent = surplusInDisplay >= 0;

  // --- FILTERED TRANSACTIONS FOR LISTINGS ---
  const todayStr = new Date().toISOString().split('T')[0];
  const startOfWeek = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff)).toISOString().split('T')[0];
  };
  const startOfInterval = {
    today: todayStr,
    week: startOfWeek(),
    month: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`,
    year: `${new Date().getFullYear()}-01-01`
  };

  const filteredTransactions = transactions.filter((t) => {
    // 1. Text search
    const textMatch =
      t.category.toLowerCase().includes(searchText.toLowerCase()) ||
      t.description.toLowerCase().includes(searchText.toLowerCase()) ||
      (t.value.toString().includes(searchText)) ||
      (t.currency.toLowerCase().includes(searchText.toLowerCase()));

    // 2. Category selection
    const categoryMatch = selectedCategory === 'all' || t.category === selectedCategory;

    // 3. Quick date interval filters
    let dateMatch = true;
    if (quickFilter !== 'all') {
      const boundaryDate = startOfInterval[quickFilter];
      dateMatch = t.date >= boundaryDate;
    }

    return textMatch && categoryMatch && dateMatch;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 transition-colors duration-200 pb-16 antialiased">
      
      {/* LOCALIZED HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-zinc-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl text-white shadow-xs">
              <Coins className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-850 dark:text-zinc-50 tracking-tight font-sans">
                  Finance Insight
                </h1>
                <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[9px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 rounded-md border border-slate-200 dark:border-zinc-700/50">
                  v3.0 - Multicurrency
                </span>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500 hidden sm:block">
                Controle financeiro automatizado, rápido e profissional
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sync Status Button with visual spinner */}
            <button
              id="sync-trigger-btn"
              onClick={triggerSync}
              title="Sincronizar dados locales"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-100/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/55 dark:border-zinc-700 hover:bg-slate-200/50 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-blue-500" />
              <span className="hidden md:inline">
                {syncState === 'syncing' ? 'Sincronizando...' : 'Salvo Offline'}
              </span>
              <RefreshCw className={`w-3 h-3 ${syncState === 'syncing' ? 'animate-spin text-amber-500' : 'text-slate-400'}`} />
            </button>

            {/* Backups Panel */}
            <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-zinc-800 rounded-xl p-0.5 border border-slate-200/60 dark:border-zinc-700/55 font-sans">
              <button
                id="btn-export"
                onClick={handleExportData}
                title="Exportar base financeira (JSON)"
                className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                id="btn-import-trigger"
                onClick={() => fileInputRef.current?.click()}
                title="Restaurar base financeira (JSON)"
                className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportData}
                accept=".json"
                className="hidden"
              />
            </div>

            {/* Theme Toggle Button */}
            <button
              id="theme-toggle-btn"
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-2 bg-slate-100/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-350 rounded-xl border border-slate-200/40 dark:border-transparent hover:bg-slate-200/50 dark:hover:bg-zinc-700 transition-all cursor-pointer"
              title="Trocar Modo claro / escuro"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-slate-600" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            </button>

            {/* Reset Defaults button */}
            <button
              id="reset-demo-btn"
              onClick={handleResetData}
              title="Restaurar dados demo"
              className="p-2 md:px-3 md:py-1.5 bg-slate-100/80 dark:bg-zinc-800 hover:bg-rose-50 hover:dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold cursor-pointer border border-slate-200/40 dark:border-transparent transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* DETAILED TOAST NOTIFICATIONS */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 animate-fade-in">
          <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl border text-sm max-w-sm ${
            toastMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 border-emerald-100 dark:border-emerald-800'
              : toastMessage.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/90 text-red-800 dark:text-red-200 border-red-100 dark:border-red-800'
              : 'bg-zinc-900 text-white border-zinc-900'
          }`}>
            {toastMessage.type === 'success' ? <CheckCircle className="w-4 h-4 stroke-[2.5]" /> : <AlertCircle className="w-4 h-4" />}
            <span className="font-medium font-sans">{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE LIMIT LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* UPPER DISPLAY CURRENCY TOGGLE PANEL */}
        <section className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-5 mb-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-5 transition-transform hover:shadow-sm duration-300">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50/80 dark:bg-zinc-800 rounded-xl border border-blue-100/30">
              <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-zinc-100 font-sans tracking-tight">
                Selecione a Moeda de Exibição
              </h2>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                O painel de controle converterá todos os saldos e relatórios automaticamente
              </p>
            </div>
          </div>

          <div className="flex p-0.5 bg-slate-100/80 dark:bg-zinc-800 rounded-xl border border-slate-200/40 dark:border-zinc-700/50 w-full md:w-auto overflow-x-auto">
            {(Object.keys(CURRENCIES) as CurrencyType[]).map((code) => {
              const active = displayCurrency === code;
              return (
                <button
                  key={code}
                  id={`base-curr-${code}`}
                  onClick={() => setDisplayCurrency(code)}
                  className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all uppercase cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs border border-slate-200/50 dark:border-zinc-650'
                      : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 border border-transparent'
                  }`}
                >
                  <span className="text-[12px] opacity-75 font-mono">{CURRENCIES[code].symbol}</span>
                  <span>{code}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 💰 PRIMARY METRICS DASHBOARD - CONSOLIDATED ONE SINGLE VIEW */}
        <section id="metrics-dashboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          
          {/* Card 1: SALDO ATUAL (AZUL) */}
          <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 shadow-xs rounded-3xl p-5 hover:-translate-y-0.5 hover:border-blue-200 dark:hover:border-blue-900/40 transition-all duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-sans">
                Saldo Atual
              </span>
              <span className="p-1.5 bg-blue-50/70 dark:bg-blue-950/20 text-blue-600 dark:text-blue-405 rounded-xl">
                <Coins className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="mt-1">
              <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400 font-sans tracking-tight leading-tight">
                {displaySymbol} {totalBalanceInDisplay.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                Fundo Real Convertido
              </p>
            </div>
          </div>

          {/* Card 2: TOTAL RECEITAS / ENTRADAS (VERDE) */}
          <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 shadow-xs rounded-3xl p-5 hover:-translate-y-0.5 hover:border-emerald-250 dark:hover:border-emerald-900/40 transition-all duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-sans">
                Recebido (Entradas)
              </span>
              <span className="p-1.5 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-405 rounded-xl">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="mt-1">
              <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-sans tracking-tight leading-tight">
                {displaySymbol} {totalEntradasInDisplay.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                Total registrado acumulado
              </p>
            </div>
          </div>

          {/* Card 3: TOTAL DESPESAS / SAÍDAS (VERMELHO) */}
          <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 shadow-xs rounded-3xl p-5 hover:-translate-y-0.5 hover:border-rose-200 dark:hover:border-rose-900/40 transition-all duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-sans">
                Gasto (Saídas)
              </span>
              <span className="p-1.5 bg-rose-50/70 dark:bg-rose-950/20 text-rose-600 dark:text-rose-405 rounded-xl">
                <ArrowDownRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="mt-1">
              <h3 className="text-xl font-bold text-rose-600 dark:text-red-405 font-sans tracking-tight leading-tight">
                {displaySymbol} {totalSaidasInDisplay.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                Despesas debitadas em conta
              </p>
            </div>
          </div>

          {/* Card 4: GASTOS PLANEJADOS (LARANJA) */}
          <div className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 shadow-xs rounded-3xl p-5 hover:-translate-y-0.5 hover:border-amber-200 dark:hover:border-amber-900/40 transition-all duration-300">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-sans">
                Gastos Planejados
              </span>
              <span className="p-1.5 bg-amber-50/70 dark:bg-amber-950/20 text-amber-600 dark:text-amber-500 rounded-xl">
                <Clock className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="mt-1">
              <h3 className="text-xl font-bold text-amber-600 dark:text-amber-500 font-sans tracking-tight leading-tight">
                {displaySymbol} {totalPlannedInDisplay.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                Faturas futuras reservadas
              </p>
            </div>
          </div>

          {/* Card 5: QUANTO SOBRARÁ (DYNAMIC SOLVENCY RATIO) */}
          <div className={`relative overflow-hidden bg-white dark:bg-zinc-900 border shadow-xs rounded-3xl p-5 hover:-translate-y-0.5 transition-all duration-300 ${
            isSolvent 
              ? 'border-slate-200/60 hover:border-emerald-300 dark:border-zinc-800' 
              : 'border-rose-455 dark:border-rose-900 animate-pulse'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-sans">
                Sobra Estimada
              </span>
              <span className={`p-1.5 rounded-xl ${
                isSolvent ? 'bg-emerald-55/70 dark:bg-emerald-955/10 text-emerald-600' : 'bg-red-105 text-red-600'
              }`}>
                {isSolvent ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              </span>
            </div>
            <div className="mt-1">
              <h3 className={`text-xl font-bold font-sans tracking-tight leading-tight ${
                isSolvent ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-red-500'
              }`}>
                {displaySymbol} {surplusInDisplay.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                Pós encargos previstos
              </p>
            </div>

            {/* Insolvent Warning Toast Banner Inside Container */}
            {!isSolvent && (
              <div className="absolute inset-x-0 bottom-0 bg-rose-600 text-[8px] uppercase font-bold text-center text-white py-0.5">
                🚨 Saldo Insuficiente!
              </div>
            )}
          </div>

        </section>

        {/* BANCO DE CONTAS INDIVIDUAIS - INDEPENDENT WALLETS */}
        <section id="individual-wallets-panel" className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-5 mb-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-705 dark:text-zinc-50 font-sans tracking-wide uppercase">
                🏦 Seus Cofres Multi-moedas (Banco)
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                Fundos líquidos reais separados em cada carteira de moeda respectiva
              </p>
            </div>
            <span className="text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg text-slate-500 dark:text-zinc-400 border border-slate-200/30 dark:border-transparent">
              4 Carteiras Ativas
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(Object.keys(CURRENCIES) as CurrencyType[]).map((code) => {
              const amount = walletBalances[code];
              const isPositive = amount >= 0;
              return (
                <div key={code} className="p-4 rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-slate-200/20 dark:border-zinc-800/50 flex flex-col justify-between hover:bg-white hover:border-slate-300 dark:hover:border-zinc-700 transition-all duration-300 hover:shadow-xs group/wallet">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold font-mono text-slate-400 group-hover/wallet:text-blue-600 dark:group-hover/wallet:text-blue-400 transition-colors uppercase">{code}</span>
                    <span className="w-2 h-2 rounded-full" style={{
                      backgroundColor: code === 'KZ' ? '#10B981' : code === 'USD' ? '#3B82F6' : code === 'EUR' ? '#8B5CF6' : '#EC4899'
                    }} />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Saldo</span>
                    <span className={`text-sm font-semibold font-mono tracking-tight leading-tight ${isPositive ? 'text-slate-800 dark:text-zinc-100' : 'text-rose-500'}`}>
                      {CURRENCIES[code].symbol} {amount.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ALERTA CRÍTICO SE O SALDO FOR INSUFICIENTE */}
        {!isSolvent && (
          <div className="p-4 mb-6 bg-rose-50 dark:bg-red-955/20 border border-rose-200/60 dark:border-red-900/40 rounded-2xl flex items-start gap-3 text-rose-700 dark:text-rose-350 animate-pulse">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider">Aviso de Risco de Caixa</h4>
              <p className="text-xs mt-0.5 font-medium leading-relaxed">
                Atenção! Seu saldo convertido atual de <span className="font-bold">{displaySymbol}{totalBalanceInDisplay.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}</span> é insuficiente para cobrir as despesas futuras planejadas de <span className="font-bold">{displaySymbol}{totalPlannedInDisplay.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}</span>. 
                Faltam exactamente <span className="font-bold">{displaySymbol}{(Math.abs(surplusInDisplay)).toLocaleString('pt-PT', { maximumFractionDigits: 0 })}</span> para cobrir todos os seus compromissos previstos. Adicione uma receita ou reavalie os valores planejados.
              </p>
            </div>
          </div>
        )}

        {/* MAIN BODY LAYOUT: CHARTS & MOVEMENT PANELS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* COLUMN 1 & 2: OPERATIONS, CHARTS AND HISTORIAL */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* INLINE OPERATIONS FOR QUICK RECORDING */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xs transition-transform hover:shadow-sm duration-300">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-805 dark:text-zinc-50 font-sans tracking-wide uppercase">
                    Registrar Movimentação de Caixa
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-400">
                    Insira entradas e saídas instantâneas para atualizar seus saldos multi-moedas
                  </p>
                </div>
                
                <div className="flex gap-2 shrink-0">
                  <button
                    id="trigger-income-btn"
                    onClick={() => { setTxType('entrada'); setIsTxModalOpen(true); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Entrada</span>
                  </button>
                  <button
                    id="trigger-expense-btn"
                    onClick={() => { setTxType('saida'); setIsTxModalOpen(true); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                  >
                    <Minus className="w-3.5 h-3.5" />
                    <span>Saída</span>
                  </button>
                </div>
              </div>

              {/* QUICK RECENT LOG INDICATOR */}
              <div className="flex items-center gap-2.5 p-3 bg-slate-50 dark:bg-zinc-800/40 rounded-2xl text-[11px] text-slate-500 dark:text-zinc-400 border border-slate-100/50 dark:border-transparent leading-relaxed">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>
                  <strong>Tip de Finanças:</strong> O Kwanza (KZ) é a moeda padrão local, mas pode registrar em USD ou EUR para controlar poupanças externas líquidas.
                </span>
              </div>
            </div>

            {/* BEAUTIFUL CHARTS PANEL */}
            <FinanceCharts transactions={transactions} displayCurrency={displayCurrency} />

            {/* DETAILED LEDGER HISTORIAL - SEARCH, FILTERS, LISTING */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-805 dark:text-zinc-50 font-sans tracking-wide uppercase">
                    Ficha de Histórico Financeiro
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-450">
                    {filteredTransactions.length} registos filtrados de {transactions.length} totais
                  </p>
                </div>

                {/* Quick reset filters */}
                {(searchText !== '' || selectedCategory !== 'all' || quickFilter !== 'all') && (
                  <button
                    id="clear-filters-btn"
                    onClick={() => { setSearchText(''); setSelectedCategory('all'); setQuickFilter('all'); }}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-205 text-slate-600 rounded-lg transition-colors cursor-pointer border border-slate-200/50"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpar Filtros</span>
                  </button>
                )}
              </div>

              {/* Search input and Quick Filters row */}
              <div className="space-y-4 mb-5">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                  <input
                    id="ledger-search-input"
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Pesquise por descrição, categoria, valor ou moeda..."
                    className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/60 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-50 rounded-2xl focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-slate-350 dark:hover:border-zinc-600 transition-all font-sans"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {/* Category Filter selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-sans font-medium">Categoria:</span>
                    <select
                      id="category-filter-select"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-705 rounded-xl text-xs text-slate-700 dark:text-zinc-200 focus:outline-none"
                    >
                      <option value="all">Todas as Categorias</option>
                      {/* Unique categories represented in existing transaction ledger */}
                      {Array.from(new Set(transactions.map(t => t.category))).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Interval Quick Filter Chips */}
                  <div className="flex gap-0.5 overflow-x-auto p-0.5 bg-slate-100/80 dark:bg-zinc-800/50 rounded-xl border border-slate-200/30">
                    {(['all', 'today', 'week', 'month', 'year'] as const).map((interval) => {
                      const name = interval === 'all' ? 'Tudo' : interval === 'today' ? 'Hoje' : interval === 'week' ? 'Semana' : interval === 'month' ? 'Mês' : 'Ano';
                      const active = quickFilter === interval;
                      return (
                        <button
                          key={interval}
                          id={`filter-chip-${interval}`}
                          onClick={() => setQuickFilter(interval)}
                          className={`px-3 py-1 text-[11px] font-semibold rounded-lg capitalize transition-colors font-sans cursor-pointer ${
                            active
                              ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-zinc-50 shadow-xs border border-slate-200/40'
                              : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* TRANSACTIONS TABLE LISTING */}
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400 font-medium font-sans">
                      <th className="py-2.5 px-2 font-sans text-[11px] uppercase tracking-wider">Data</th>
                      <th className="py-2.5 px-2 font-sans text-[11px] uppercase tracking-wider">Categoria / Descrição</th>
                      <th className="py-2.5 px-2 text-right font-sans text-[11px] uppercase tracking-wider">Valor Original</th>
                      <th className="py-2.5 px-2 text-right font-sans text-[11px] uppercase tracking-wider">Equivalente ({displayCurrency})</th>
                      <th className="py-2.5 px-2 text-right font-sans text-[11px] uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-zinc-850">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400 dark:text-zinc-500 font-sans italic text-xs">
                          Nenhum resultado filtrado coincide com sua pesquisa.
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((tx) => {
                        const isEntry = tx.type === 'entrada';
                        const convertedValue = convertCurrency(tx.value, tx.currency, displayCurrency);
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors group"
                          >
                            {/* Date */}
                            <td className="py-3 px-2 text-slate-400 dark:text-zinc-400 whitespace-nowrap font-mono text-xs">
                              {tx.date}
                            </td>

                            {/* Category & Description details */}
                            <td className="py-3 px-2">
                              <div className="flex flex-col">
                                <span className="font-semibold text-slate-705 dark:text-zinc-100 text-xs">
                                  {tx.category}
                                </span>
                                <span className="text-[11px] text-slate-400 dark:text-zinc-500 max-w-xs truncate" title={tx.description}>
                                  {tx.description}
                                </span>
                              </div>
                            </td>

                            {/* Original Currency Value */}
                            <td className={`py-3 px-2 text-right font-mono font-bold text-xs whitespace-nowrap ${
                              isEntry ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 dark:text-red-405'
                            }`}>
                              {isEntry ? '+' : '-'} {CURRENCIES[tx.currency].symbol} {tx.value.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </td>

                            {/* Converted Equivalent Value */}
                            <td className="py-3 px-2 text-right font-mono font-semibold text-xs text-slate-800 dark:text-zinc-100 whitespace-nowrap">
                              {displaySymbol} {convertedValue.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </td>

                            {/* Options Action */}
                            <td className="py-3 px-2 text-right whitespace-nowrap">
                              <button
                                onClick={() => handleDeleteTransaction(tx.id)}
                                title="Eliminar transação"
                                className="p-1.5 text-slate-300 hover:text-rose-505 rounded-lg hover:bg-rose-50/80 dark:hover:bg-red-955/20 transition-all cursor-pointer inline-flex md:opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </div>

          {/* COLUMN 3: FUTURE EXPENSE PLANNING & STATS SIDEBAR */}
          <div className="space-y-6">
            
            {/* INLINE OPERATIONS FOR REGISTERING DESPESA FUTURA */}
            <div id="payment-plans" className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-705 dark:text-zinc-50 font-sans tracking-wide uppercase">
                    📋 Planejar Gastos Futuros
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-zinc-400">
                    Programe faturas previsíveis para calcular sobra de caixa automática
                  </p>
                </div>

                <button
                  id="trigger-plan-btn"
                  onClick={() => setIsPlanModalOpen(true)}
                  className="p-1.5 bg-amber-50 dark:bg-amber-950/20 text-amber-600 hover:bg-amber-100/60 rounded-xl cursor-pointer transition-colors border border-amber-200/20"
                  title="Criar novo Planeamento"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* LISTING EXPERIENCED ACTIVE PLANS */}
              <div className="space-y-3">
                {plannedExpenses.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-xs italic">Nenhum compromisso planejado registado.</p>
                  </div>
                ) : (
                  plannedExpenses.map((plan) => {
                    const planConverted = convertCurrency(plan.value, plan.currency, displayCurrency);
                    return (
                      <div
                        key={plan.id}
                        className="p-3.5 bg-slate-50/70 dark:bg-zinc-800/40 rounded-2xl border border-slate-200/30 dark:border-zinc-800/40 hover:border-amber-200/50 dark:hover:border-amber-900/30 transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-semibold text-xs text-slate-705 dark:text-zinc-200 font-sans block">
                              {plan.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                              Previsão: {plan.date} • Categoria: {plan.category}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-mono font-extrabold text-amber-600 block">
                              {CURRENCIES[plan.currency].symbol} {plan.value.toLocaleString('pt-PT')}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                              ≈ {displaySymbol}{planConverted.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}
                            </span>
                          </div>
                        </div>

                        {/* Interactive fast Actions inside list items */}
                        <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-205/60 dark:border-zinc-800/30 md:opacity-0 group-hover:opacity-100 transition-all">
                          <button
                            onClick={() => handleMarkPlanAsCompleted(plan)}
                            className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                          >
                            <Check className="w-3 h-3" />
                            <span>Pagar / Efetivar</span>
                          </button>
                          <button
                            onClick={() => handleDeletePlannedExpense(plan.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-md cursor-pointer transition-colors"
                            title="Eliminar planeamento"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

              {/* Total planned accumulator footer */}
              {plannedExpenses.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-zinc-850 flex justify-between items-center text-xs font-semibold text-slate-500">
                  <span>Total Planeado:</span>
                  <span className="text-amber-600 font-mono font-bold text-sm">
                    {displaySymbol} {totalPlannedInDisplay.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              )}
            </div>

            {/* INTEGRATION TIPS & KNOWLEDGE - VALUE ADDING INSIGHT PANEL */}
            <div className="bg-gradient-to-br from-slate-900 to-zinc-950 text-white rounded-3xl p-6 shadow-xs relative overflow-hidden border border-slate-200/50 dark:border-zinc-805">
              {/* background decoration blobs */}
              <div className="absolute -right-16 -bottom-16 w-36 h-36 rounded-full bg-slate-800/45 blur-xl" />
              <div className="absolute left-10 -top-10 w-24 h-24 rounded-full bg-zinc-800/30 blur-lg" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-4 h-4 text-amber-400 animate-pulse" />
                  <h4 className="font-bold text-[10px] font-sans tracking-wider uppercase opacity-85">
                    Dicas Finance Insight
                  </h4>
                </div>
                
                <h3 className="text-base font-bold font-sans tracking-tight uppercase leading-snug">
                  Como poupar mais em multi-moedas?
                </h3>
                
                <p className="text-[11px] text-zinc-300 leading-relaxed mt-2.5">
                  Evite manter despesas recorrentes em moedas estrangeiras fortes (USD/EUR) se a sua renda mensal primária provém do Kwanza Angolano (KZ). 
                  Flutuações cambiais repentinas podem elevar as subscrições online rapidamente! Programe compras críticas usando o painel superior.
                </p>

                <div className="mt-4 p-2.5 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-[11px] font-semibold text-zinc-355">
                  <span>Dica de Câmbio:</span>
                  <span className="font-mono bg-white/10 px-2 py-0.5 rounded-lg text-amber-205">
                    1 USD = 833 KZ (Ref)
                  </span>
                </div>
              </div>
            </div>

            {/* SYNC & BACKUP INSTRUCTIONS EXPANDED CARD */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-5 text-xs text-slate-400 dark:text-zinc-400 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-705 dark:text-zinc-200 font-sans flex items-center gap-1.5 uppercase tracking-wide">
                <Database className="w-3.5 h-3.5 text-slate-400" />
                Segurança de Dados
              </h4>
              <p className="leading-relaxed text-[11px]">
                Este aplicativo utiliza o armazenamento seguro persistente local do browser. O seu dinheiro é privado e seus saldos nunca trafegam por servidores externos.
              </p>
              <div className="p-3 bg-slate-50/70 dark:bg-zinc-800/40 rounded-2xl flex flex-col gap-1.5 border border-slate-100/50">
                <span className="font-semibold text-slate-700 dark:text-zinc-300">💡 Cópias de Segurança:</span>
                <span className="text-[11px] leading-normal">Pode descarregar e restaurar faturas inteiras exportando em frentes JSON. Isso permite migrar saldos entre browser e mobile facilmente!</span>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* --- MODAL DIALOGS --- */}

      {/* MODAL 1: REGISTER TRANSACTION (ENTRADA / SAÍDA) */}
      {isTxModalOpen && (
        <div id="tx-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-sm border border-slate-200/65 dark:border-zinc-800 p-6 shadow-xl relative">
            <button
              onClick={() => setIsTxModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:text-zinc-500 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50 font-sans mb-1 flex items-center gap-1.5 uppercase tracking-wide">
              <Coins className={`w-4 h-4 ${txType === 'entrada' ? 'text-emerald-500' : 'text-rose-500'}`} />
              Registrar {txType === 'entrada' ? 'Entrada (Receita)' : 'Saída (Despesa)'}
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">
              Informe a quantia correspondente na carteira devida
            </p>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              
              {/* Type toggle */}
              <div className="grid grid-cols-2 p-0.5 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200/30">
                <button
                  type="button"
                  onClick={() => setTxType('entrada')}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    txType === 'entrada'
                      ? 'bg-white dark:bg-zinc-700 text-emerald-600 dark:text-emerald-400 shadow-xs border border-slate-200/40'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Entrada (Verde)
                </button>
                <button
                  type="button"
                  onClick={() => setTxType('saida')}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    txType === 'saida'
                      ? 'bg-white dark:bg-zinc-700 text-rose-600 dark:text-rose-400 shadow-xs border border-slate-200/40'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Saída (Vermelho)
                </button>
              </div>

              {/* Currency & Original Value inputs */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Moeda</label>
                  <select
                    id="tx-currency-select"
                    value={txCurrency}
                    onChange={(e) => setTxCurrency(e.target.value as CurrencyType)}
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white cursor-pointer"
                  >
                    {Object.keys(CURRENCIES).map((code) => (
                      <option key={code} value={code}>
                        {code} ({CURRENCIES[code as CurrencyType].symbol})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Valor Original</label>
                  <input
                    id="tx-value-input"
                    type="number"
                    step="any"
                    value={txValue}
                    onChange={(e) => setTxValue(e.target.value)}
                    placeholder="Ex: 50.000"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Date & Category field row */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Data</label>
                  <input
                    id="tx-date-input"
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    required
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Categoria</label>
                  <select
                    id="tx-category-select"
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    {CATEGORIES.filter(c => c.type === txType).map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Descrição (opcional)</label>
                <input
                  id="tx-description-input"
                  type="text"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  placeholder="Ex: Almoço de negócios, Subscrição digital..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Converted preview to display currency inside form for convenience and transparency */}
              {txValue && !isNaN(parseFloat(txValue)) && (
                <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-100/50 dark:border-blue-900/30 text-[11px] text-blue-700 dark:text-blue-300 flex justify-between items-center">
                  <span>Equivalente Geral:</span>
                  <span className="font-mono font-bold text-xs">
                    {displaySymbol} {convertCurrency(parseFloat(txValue), txCurrency, displayCurrency).toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-400 hover:text-slate-650 hover:bg-slate-50 rounded-xl cursor-pointer text-center"
                >
                  Cancelar
                </button>
                <button
                  id="tx-submit-btn"
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded-xl shadow-xs transition-colors cursor-pointer text-center"
                >
                  Salvar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER PLANNED EXPENSE (DESPESA FUTURA) */}
      {isPlanModalOpen && (
        <div id="plan-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-sm border border-slate-200/65 dark:border-zinc-800 p-6 shadow-xl relative">
            <button
              onClick={() => setIsPlanModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:text-zinc-500 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50 font-sans mb-1 flex items-center gap-1.5 uppercase tracking-wide">
              <Clock className="w-4 h-4 text-amber-500" />
              Agendar Gasto Futuro
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">
              Simule orçamentos previstos para se resguardar de surpresas de caixa
            </p>

            <form onSubmit={handleAddPlannedExpense} className="space-y-4">
              
              {/* Product / Expense Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Nome da Despesa</label>
                <input
                  id="plan-name-input"
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Ex: Aluguel do Escritório, Internet..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Currency & Predicted Value inputs */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Moeda</label>
                  <select
                    id="plan-currency-select"
                    value={planCurrency}
                    onChange={(e) => setPlanCurrency(e.target.value as CurrencyType)}
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white cursor-pointer"
                  >
                    {Object.keys(CURRENCIES).map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Valor Previsto</label>
                  <input
                    id="plan-value-input"
                    type="number"
                    step="any"
                    value={planValue}
                    required
                    onChange={(e) => setPlanValue(e.target.value)}
                    placeholder="Ex: 15.000 ou 100"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Date & Category row */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Data de Cobrança</label>
                  <input
                    id="plan-date-input"
                    type="date"
                    value={planDate}
                    onChange={(e) => setPlanDate(e.target.value)}
                    required
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Categoria</label>
                  <select
                    id="plan-category-select"
                    value={planCategory}
                    onChange={(e) => setPlanCategory(e.target.value)}
                    className="w-full px-2.5 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 rounded-xl text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    {CATEGORIES.filter(c => c.type === 'saida').map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Solvency Simulator preview inside layout */}
              {planValue && !isNaN(parseFloat(planValue)) && (
                <div className="p-3 bg-amber-50 dark:bg-amber-955/20 rounded-xl border border-amber-100 dark:border-amber-900/30 text-[11px] text-amber-850 dark:text-amber-300 flex justify-between items-center">
                  <span>Simulação em Moeda Geral:</span>
                  <strong className="font-mono">
                    {displaySymbol} {convertCurrency(parseFloat(planValue), planCurrency, displayCurrency).toLocaleString('pt-PT', { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              )}

              {/* Save Plan Button */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-400 hover:text-slate-650 hover:bg-slate-50 rounded-xl cursor-pointer text-center"
                >
                  Cancelar
                </button>
                <button
                  id="plan-submit-btn"
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-xs transition-colors cursor-pointer text-center"
                >
                  Registrar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* FLOATING QUICK LOG ACTION ON RESPONSIVE PHONES */}
      <div className="md:hidden fixed bottom-6 right-6 z-40 flex flex-col gap-2">
        <button
          id="floating-trigger-action-btn"
          onClick={() => { setTxType('entrada'); setIsTxModalOpen(true); }}
          className="flex items-center justify-center h-12 w-12 bg-blue-500 active:bg-blue-600 text-white shadow-lg rounded-full cursor-pointer transition-transform"
          title="Nova Transação rápida"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>

    </div>
  );
}
