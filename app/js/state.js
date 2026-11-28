const KEY = 'dom-budget-v1';

export const categories = ['Становање', 'Намирнице', 'Превоз', 'Рачуни', 'Здравље', 'Деца', 'Изласци', 'Одећа', 'Остало'];
export const accounts = ['Текући рачун', 'Готовина', 'Штедни рачун'];

function demo() {
  const month = new Date().toISOString().slice(0, 7);
  const tx = [
    ['Приход', 'Приход', 184000, 1, 'Зарада · Марко'], ['Приход', 'Приход', 126000, 2, 'Зарада · Јелена'],
    ['Становање', 'Трошак', 54000, 3, 'Закуп стана'], ['Намирнице', 'Трошак', 12840, 4, 'Недељна куповина'],
    ['Превоз', 'Трошак', 4200, 5, 'Гориво'], ['Рачуни', 'Трошак', 11850, 6, 'Струја и комуналије'],
    ['Здравље', 'Трошак', 3650, 8, 'Апотека'], ['Намирнице', 'Трошак', 8940, 10, 'Пијаца и продавница'],
    ['Изласци', 'Трошак', 5200, 12, 'Ручак са породицом'], ['Деца', 'Трошак', 6800, 14, 'Школски прибор'],
    ['Превоз', 'Трошак', 3100, 16, 'Месечна карта'], ['Намирнице', 'Трошак', 11260, 18, 'Велика куповина'],
    ['Рачуни', 'Трошак', 4290, 20, 'Интернет и телефони'], ['Одећа', 'Трошак', 7400, 21, 'Јакна за Луку'],
    ['Здравље', 'Трошак', 1850, 22, 'Витамини'], ['Изласци', 'Трошак', 2860, 23, 'Биоскоп'],
  ].map(([category, type, amount, day, note], i) => ({ id: `d${i}`, category, type, amount, date: `${month}-${String(day).padStart(2, '0')}`, account: i % 4 === 0 ? 'Готовина' : 'Текући рачун', note }));
  return { version: 1, profile: 'Породица Петровић', month, transactions: tx, budgets: { Становање: 60000, Намирнице: 52000, Превоз: 18000, Рачуни: 22000, Здравље: 10000, Деца: 16000, Изласци: 14000, Одећа: 12000, Остало: 10000 }, bills: [
    { id: 'b1', name: 'Струја и комуналије', amount: 11850, due: `${month}-26`, frequency: 'Месечно', paid: false },
    { id: 'b2', name: 'Интернет и телефони', amount: 4290, due: `${month}-28`, frequency: 'Месечно', paid: false },
    { id: 'b3', name: 'Осигурање стана', amount: 3200, due: `${month}-30`, frequency: 'Месечно', paid: true },
    { id: 'b4', name: 'Вртић', amount: 14500, due: `${month}-25`, frequency: 'Месечно', paid: false },
    { id: 'b5', name: 'Премија осигурања', amount: 6800, due: `${month}-27`, frequency: 'Годишње', paid: false },
  ], goals: [
    { id: 'g1', name: 'Летовање у Грчкој', target: 180000, current: 108000, date: '2027-06-01' },
    { id: 'g2', name: 'Фонд за непредвиђено', target: 300000, current: 172000, date: '2027-12-31' },
    { id: 'g3', name: 'Нови лаптоп', target: 95000, current: 47500, date: '2027-03-15' },
  ] };
}

export function load() {
  try { const value = JSON.parse(localStorage.getItem(KEY)); if (value?.version === 1 && Array.isArray(value.transactions)) return value; } catch {}
  const value = demo(); save(value); return value;
}
export function save(value) { localStorage.setItem(KEY, JSON.stringify({ ...value, version: 1 })); }
export function reset() { const value = demo(); save(value); return value; }
export function uid() { return `x${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`; }
export function money(amount) { return new Intl.NumberFormat('sr-RS', { style: 'currency', currency: 'RSD', maximumFractionDigits: 0 }).format(amount); }
export function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
export function monthLabel(month) { return new Intl.DateTimeFormat('sr-RS', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`)); }
export function monthTransactions(data) { return data.transactions.filter(tx => tx.date.startsWith(data.month)); }
export function totals(data) { const list = monthTransactions(data); const income = list.filter(x => x.type === 'Приход').reduce((a, x) => a + x.amount, 0); const expenses = list.filter(x => x.type === 'Трошак').reduce((a, x) => a + x.amount, 0); return { income, expenses, balance: income - expenses, rate: income ? Math.round((income - expenses) / income * 100) : 0 }; }
