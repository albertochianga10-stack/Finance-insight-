/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaction, CurrencyType } from '../types';
import { convertCurrency, CURRENCIES } from '../data';

interface FinanceChartsProps {
  transactions: Transaction[];
  displayCurrency: CurrencyType;
}

export default function FinanceCharts({ transactions, displayCurrency }: FinanceChartsProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'categories' | 'evolution' | 'comparison'>('categories');
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{ date: string; value: number; x: number; y: number } | null>(null);

  const displaySymbol = CURRENCIES[displayCurrency].symbol;

  // 1. Process Expenses by Category
  const expenses = transactions.filter((t) => t.type === 'saida');
  const totalExpenses = expenses.reduce(
    (sum, t) => sum + convertCurrency(t.value, t.currency, displayCurrency),
    0
  );

  const expensesByCategory: Record<string, number> = {};
  expenses.forEach((t) => {
    const valueInDisplay = convertCurrency(t.value, t.currency, displayCurrency);
    expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + valueInDisplay;
  });

  const categoryChartData = Object.entries(expensesByCategory)
    .map(([category, value]) => ({
      category,
      value,
      percentage: totalExpenses > 0 ? (value / totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);

  // 2. Process Incomes by Category
  const incomes = transactions.filter((t) => t.type === 'entrada');
  const totalIncomes = incomes.reduce(
    (sum, t) => sum + convertCurrency(t.value, t.currency, displayCurrency),
    0
  );

  const incomesByCategory: Record<string, number> = {};
  incomes.forEach((t) => {
    const valueInDisplay = convertCurrency(t.value, t.currency, displayCurrency);
    incomesByCategory[t.category] = (incomesByCategory[t.category] || 0) + valueInDisplay;
  });

  const incomeCategoryData = Object.entries(incomesByCategory)
    .map(([category, value]) => ({
      category,
      value,
      percentage: totalIncomes > 0 ? (value / totalIncomes) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);

  // Colors for categories
  const categoryColors: Record<string, string> = {
    'Alimentação': '#EF4444', // Red
    'Transporte': '#F87171',
    'Internet': '#DC2626',
    'Energia': '#F59E0B', // Orange
    'Água': '#3B82F6', // Blue
    'Educação': '#B91C1C',
    'Saúde': '#EF4444',
    'Lazer': '#EC4899', // Pink
    'Compras': '#8B5CF6', // Purple
    'Salário': '#10B981', // Green
    'Negócios': '#059669',
    'Freelances': '#34D399',
    'Investimentos': '#047857',
    'Outros': '#6B7280',
    'Outros Rendimentos': '#6EE7B7',
  };

  const getCategoryColor = (cat: string) => categoryColors[cat] || '#8B5CF6';

  // 3. Balance Evolution Data
  // Sort transactions by date
  const sortedTrans = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let runningBalance = 0;
  const evolutionPoints = sortedTrans.map((t) => {
    const valInDisplay = convertCurrency(t.value, t.currency, displayCurrency);
    if (t.type === 'entrada') {
      runningBalance += valInDisplay;
    } else {
      runningBalance -= valInDisplay;
    }
    return {
      date: t.date,
      balance: runningBalance,
    };
  });

  // Unique elements for line graph
  const groupedEvolutionPoints: { date: string; balance: number }[] = [];
  evolutionPoints.forEach((p) => {
    const existing = groupedEvolutionPoints.find((x) => x.date === p.date);
    if (existing) {
      existing.balance = p.balance; // Keep the last balance of that day
    } else {
      groupedEvolutionPoints.push({ ...p });
    }
  });

  // Ensure we have at least 2 points to draw
  if (groupedEvolutionPoints.length === 1) {
    groupedEvolutionPoints.unshift({
      date: new Date(new Date(groupedEvolutionPoints[0].date).getTime() - 86400000).toISOString().split('T')[0],
      balance: 0,
    });
  }

  // 4. Comparison Data (Last 5 transactions / quick values or simple weekly groups)
  const weekStats: { label: string; income: number; expense: number }[] = [];
  // Standard categories summary
  const comparisonCats = ['Alimentação', 'Transporte', 'Internet', 'Contas / Outros'];
  const comparisonExpenseStats = comparisonCats.map(cat => {
    if (cat === 'Contas / Outros') {
      const rest = expenses.filter(e => !['Alimentação', 'Transporte', 'Internet'].includes(e.category));
      return {
        name: cat,
        value: rest.reduce((sum, e) => sum + convertCurrency(e.value, e.currency, displayCurrency), 0)
      };
    }
    return {
      name: cat,
      value: expenses
        .filter(e => e.category === cat)
        .reduce((sum, e) => sum + convertCurrency(e.value, e.currency, displayCurrency), 0)
    };
  });

  return (
    <div id="finance-charts-panel" className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xs font-bold text-slate-705 dark:text-zinc-50 font-sans tracking-wide uppercase">
            📊 Relatórios e Análises
          </h3>
          <p className="text-[11px] text-slate-400 dark:text-zinc-400 font-sans mt-0.5">
            Métricas detalhadas em tempo real convertidas para {displayCurrency}
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex p-0.5 bg-slate-100 dark:bg-zinc-800/80 rounded-xl max-w-max border border-slate-200/30">
          <button
            id="tab-categories"
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors font-sans cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-white dark:bg-zinc-700 text-slate-805 dark:text-zinc-50 shadow-xs border border-slate-200/30'
                : 'text-slate-400 dark:text-zinc-400 hover:text-slate-700'
            }`}
          >
            Categorias
          </button>
          <button
            id="tab-evolution"
            onClick={() => setActiveTab('evolution')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors font-sans cursor-pointer ${
              activeTab === 'evolution'
                ? 'bg-white dark:bg-zinc-700 text-slate-805 dark:text-zinc-50 shadow-xs border border-slate-200/30'
                : 'text-slate-400 dark:text-zinc-400 hover:text-slate-700'
            }`}
          >
            Evolução
          </button>
          <button
            id="tab-comparison"
            onClick={() => setActiveTab('comparison')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors font-sans cursor-pointer ${
              activeTab === 'comparison'
                ? 'bg-white dark:bg-zinc-700 text-slate-805 dark:text-zinc-50 shadow-xs border border-slate-200/30'
                : 'text-slate-400 dark:text-zinc-400 hover:text-slate-700'
            }`}
          >
            Maiores Despesas
          </button>
        </div>
      </div>

      {/* CHART CONTENT VIEWS */}
      <div className="min-h-[280px]">
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Pie / Doughnut Chart using Custom SVGs */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2">Despesas por Categoria</span>
              {totalExpenses === 0 ? (
                <div className="h-44 w-44 rounded-full border border-dashed border-slate-200 dark:border-zinc-700 flex flex-col items-center justify-center text-center p-4">
                  <span className="text-xs text-slate-400">Sem saídas registadas</span>
                </div>
              ) : (
                <div className="relative h-48 w-48 flex items-center justify-center">
                  {/* Dynamic Doughnut SVG */}
                  <svg width="180" height="180" className="transform -rotate-90">
                    {(() => {
                      let accumulatedAngle = 0;
                      return categoryChartData.map((item, index) => {
                        const radius = 65;
                        const circumference = 2 * Math.PI * radius;
                        const percentage = item.percentage;
                        const strokeDasharray = `${(percentage * circumference) / 100} ${circumference}`;
                        const strokeDashoffset = -accumulatedAngle;
                        accumulatedAngle += (percentage * circumference) / 100;
                        const color = getCategoryColor(item.category);
                        const isHovered = hoveredCategory === item.category;

                        return (
                          <circle
                            key={item.category}
                            cx="90"
                            cy="90"
                            r={radius}
                            fill="transparent"
                            stroke={color}
                            strokeWidth={isHovered ? "18" : "12"}
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-300 cursor-pointer"
                            onMouseEnter={() => setHoveredCategory(item.category)}
                            onMouseLeave={() => setHoveredCategory(null)}
                          />
                        );
                      });
                    })()}
                  </svg>
                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent pointer-events-none">
                    <span className="text-[9px] text-slate-400 uppercase font-sans tracking-widest font-bold">Total Saídas</span>
                    <span className="text-base font-extrabold text-rose-500 dark:text-red-400 font-sans tracking-tight">
                      {displaySymbol} {totalExpenses.toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </span>
                    {hoveredCategory && (
                      <span className="text-[10px] font-bold text-slate-700 dark:text-zinc-200 mt-1 max-w-[125px] truncate text-center">
                        {hoveredCategory}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Explanatory Legend / Progress Bar listings */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-sans">
                Distribuição de Gastos (%)
              </h4>
              {categoryChartData.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Nenhum gasto registado até ao momento.</p>
              ) : (
                categoryChartData.slice(0, 5).map((item) => (
                  <div
                    key={item.category}
                    className={`p-2 rounded-2xl transition-colors ${
                      hoveredCategory === item.category ? 'bg-slate-50 dark:bg-zinc-800/50' : ''
                    }`}
                    onMouseEnter={() => setHoveredCategory(item.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full inline-block shrink-0"
                          style={{ backgroundColor: getCategoryColor(item.category) }}
                        />
                        <span className="font-semibold text-slate-700 dark:text-zinc-350">{item.category}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-300">
                        {displaySymbol}{item.value.toLocaleString('pt-PT', { maximumFractionDigits: 0 })} ({item.percentage.toFixed(0)}%)
                      </span>
                    </div>
                    {/* Tiny visual progress bar */}
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: getCategoryColor(item.category),
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* LINE EVOLUTION CHART */}
        {activeTab === 'evolution' && (
          <div className="relative group/chart pt-2">
            {groupedEvolutionPoints.length < 2 ? (
              <div className="h-56 w-full flex items-center justify-center border border-dashed border-slate-200 dark:border-zinc-700 rounded-2xl">
                <span className="text-xs text-slate-400">Adicione mais transações para ver a evolução</span>
              </div>
            ) : (
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 inline-block">Linha do Saldo Geral ({displayCurrency})</span>
                {/* SVG Line Graph */}
                <svg viewBox="0 0 500 200" width="100%" height="200" className="overflow-visible">
                  <defs>
                    <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.00" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  <line x1="0" y1="40" x2="500" y2="40" stroke="#F1F5F9" strokeWidth="0.5" strokeDasharray="3,3" className="dark:stroke-zinc-800" />
                  <line x1="0" y1="100" x2="500" y2="100" stroke="#F1F5F9" strokeWidth="0.5" strokeDasharray="3,3" className="dark:stroke-zinc-800" />
                  <line x1="0" y1="160" x2="500" y2="160" stroke="#F1F5F9" strokeWidth="0.5" strokeDasharray="3,3" className="dark:stroke-zinc-800" />

                  {(() => {
                    const paddingX = 25;
                    const paddingY = 25;
                    const widthRef = 500 - paddingX * 2;
                    const heightRef = 200 - paddingY * 2;

                    const balances = groupedEvolutionPoints.map(p => p.balance);
                    const minVal = Math.min(...balances, 0); // Include zero
                    const maxVal = Math.max(...balances, 100) * 1.1; // Max with 10% safety buffer
                    const valRange = maxVal - minVal;

                    const points = groupedEvolutionPoints.map((p, index) => {
                      const x = paddingX + (index / (groupedEvolutionPoints.length - 1)) * widthRef;
                      const y = 200 - paddingY - ((p.balance - minVal) / (valRange || 1)) * heightRef;
                      return { x, y, date: p.date, val: p.balance };
                    });

                    // Render custom path string
                    let pathD = `M ${points[0].x} ${points[0].y}`;
                    for (let i = 1; i < points.length; i++) {
                      pathD += ` L ${points[i].x} ${points[i].y}`;
                    }

                    // Render closed area graph string
                    const areaD = `${pathD} L ${points[points.length - 1].x} 175 L ${points[0].x} 175 Z`;

                    return (
                      <>
                        {/* Shaded Area under Curve */}
                        <path d={areaD} fill="url(#balanceGradient)" />

                        {/* Smooth Line Curve */}
                        <path d={pathD} fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Node Dots on Hover / standard display */}
                        {points.map((p, idx) => (
                          <g key={idx}>
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={hoveredDataPoint?.date === p.date ? "5.5" : "3"}
                              fill={p.val >= 0 ? "#10B981" : "#EF4444"}
                              stroke="#FFFFFF"
                              strokeWidth="1"
                              className="cursor-pointer transition-all duration-150 shadow-xs"
                              onMouseEnter={(e) => {
                                setHoveredDataPoint({
                                  date: p.date,
                                  value: p.val,
                                  x: p.x,
                                  y: p.y
                                });
                              }}
                              onMouseLeave={() => setHoveredDataPoint(null)}
                            />
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>

                {/* Evolution Tooltip box */}
                <div className="flex justify-between items-center mt-3 px-1 text-[10px] text-slate-400 font-mono">
                  <span>{groupedEvolutionPoints[0].date}</span>
                  {hoveredDataPoint ? (
                    <span className="bg-slate-900 dark:bg-zinc-800 text-white px-2.5 py-1 rounded-lg mb-2 font-sans font-semibold text-[11px] absolute left-[50%] transform -translate-x-[50%] top-[4px] shadow-md animate-fade-in border border-slate-200/20">
                      {hoveredDataPoint.date}: <span className="font-mono text-blue-400">{displaySymbol}{hoveredDataPoint.value.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Passe o cursor sobre os pontos para ver o saldo diário</span>
                  )}
                  <span>{groupedEvolutionPoints[groupedEvolutionPoints.length - 1].date}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* COMPARISON OF MAIN EXPENSE CATEGORIES */}
        {activeTab === 'comparison' && (
          <div className="space-y-4">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 inline-block">Análise Comparativa de Despesas (Em {displayCurrency})</span>
            {comparisonExpenseStats.every(stat => stat.value === 0) ? (
              <p className="text-xs text-slate-400 italic py-10 text-center border border-dashed border-slate-250 dark:border-zinc-700 rounded-2xl">
                Nenhum gasto disponível para listagem.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {comparisonExpenseStats.map((stat) => {
                  const maxExpenseVal = Math.max(...comparisonExpenseStats.map(s => s.value), 1);
                  const relativePercentage = (stat.value / maxExpenseVal) * 100;
                  return (
                    <div key={stat.name} className="p-3 bg-slate-50/60 dark:bg-zinc-800/40 rounded-2xl border border-slate-200/30 dark:border-zinc-800/40">
                      <div className="flex justify-between items-center text-xs mb-1.5">
                        <span className="font-semibold text-slate-700 dark:text-zinc-300">{stat.name}</span>
                        <span className="font-mono text-zinc-900 dark:text-zinc-100 font-bold">
                          {displaySymbol} {stat.value.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 dark:bg-zinc-700/50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full transition-all duration-300"
                          style={{ width: `${relativePercentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-2xl border border-emerald-150/40">
              <h5 className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 mb-1 flex items-center gap-1">
                💡 ECONOMIA ACUMULADA
              </h5>
              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-normal">
                A sua renda total equivale a {displaySymbol}{totalIncomes.toLocaleString('pt-PT', { maximumFractionDigits: 0 })} e as suas despesas a {displaySymbol}{totalExpenses.toLocaleString('pt-PT', { maximumFractionDigits: 0 })}. 
                {totalIncomes > totalExpenses ? (
                  <> Está a economizar <span className="font-bold underline text-emerald-700">{displaySymbol}{(totalIncomes - totalExpenses).toLocaleString('pt-PT', { maximumFractionDigits: 0 })}</span>, ou seja, <span className="font-bold">{((totalIncomes - totalExpenses) / totalIncomes * 100).toFixed(0)}%</span> dos seus rendimentos!</>
                ) : (
                  <> Atualmente, os seus gastos superam a sua receita. Considere reavaliar o seu planeamento de compras no painel lateral abaixo.</>
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
