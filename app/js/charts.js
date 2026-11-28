import { categories, money, monthTransactions } from './state.js';

export function flowChart(data) {
  const days = Array.from({ length: 6 }, (_, i) => ({ label: ['1–5', '6–10', '11–15', '16–20', '21–25', '26–31'][i], income: 0, expense: 0 }));
  monthTransactions(data).forEach(tx => { const slot = Math.min(5, Math.floor((Number(tx.date.slice(8)) - 1) / 5)); days[slot][tx.type === 'Приход' ? 'income' : 'expense'] += tx.amount; });
  const max = Math.max(...days.flatMap(d => [d.income, d.expense]), 1);
  return `<div class="flow-chart" role="img" aria-label="Новчани ток по петодневним периодима">${days.map(d => `<div class="flow-col"><div class="bars"><i class="bar income" style="height:${Math.max(d.income ? 5 : 0, d.income / max * 100)}%" title="Приход ${money(d.income)}"></i><i class="bar expense" style="height:${Math.max(d.expense ? 5 : 0, d.expense / max * 100)}%" title="Трошкови ${money(d.expense)}"></i></div><small>${d.label}</small></div>`).join('')}</div>`;
}

export function categoryList(data) {
  const spent = monthTransactions(data).filter(x => x.type === 'Трошак');
  return categories.map((name, i) => { const amount = spent.filter(x => x.category === name).reduce((sum, x) => sum + x.amount, 0); const cap = data.budgets[name] || 0; if (!amount && !cap) return ''; return `<div class="category-row"><div><span class="category-mark mark-${i % 5}"></span><b>${name}</b><span>${money(amount)} <small>од ${money(cap)}</small></span></div><div class="progress"><i style="width:${Math.min(100, cap ? amount / cap * 100 : 0)}%"></i></div></div>`; }).join('');
}
