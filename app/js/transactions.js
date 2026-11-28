import { accounts, categories, esc, money, monthTransactions, uid } from './state.js';

export function transactionTable(data, filter = '', type = '') {
  const rows = monthTransactions(data).filter(tx => `${tx.category} ${tx.note} ${tx.account}`.toLowerCase().includes(filter.toLowerCase()) && (!type || tx.type === type)).sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="table-wrap"><table><thead><tr><th>Опис</th><th>Категорија</th><th>Датум</th><th>Рачун</th><th class="numeric">Износ</th><th></th></tr></thead><tbody>${rows.map(tx => `<tr><td><b>${esc(tx.note || tx.category)}</b><small>${tx.type}</small></td><td>${esc(tx.category)}</td><td>${new Intl.DateTimeFormat('sr-RS').format(new Date(`${tx.date}T12:00:00`))}</td><td>${esc(tx.account)}</td><td class="numeric ${tx.type === 'Приход' ? 'positive' : ''}">${tx.type === 'Приход' ? '+' : '−'}${money(tx.amount)}</td><td><button class="icon-button" data-edit-tx="${tx.id}" aria-label="Измени трансакцију">Измени</button></td></tr>`).join('') || '<tr><td colspan="6">Нема резултата за изабрани месец.</td></tr>'}</tbody></table></div>`;
}

export function transactionDialog(tx = null) {
  return `<dialog id="tx-dialog"><form id="tx-form"><div class="dialog-head"><div><small>НОВИ УНОС</small><h2>${tx ? 'Измени трансакцију' : 'Додај трансакцију'}</h2></div><button type="button" class="icon-button" data-close-dialog aria-label="Затвори">Затвори</button></div><label>Врста<select name="type"><option ${tx?.type !== 'Приход' ? 'selected' : ''}>Трошак</option><option ${tx?.type === 'Приход' ? 'selected' : ''}>Приход</option></select></label><label>Износ у динарима<input name="amount" type="number" min="1" max="100000000" step="1" required value="${tx?.amount ?? ''}" placeholder="нпр. 2.500"></label><div class="form-row"><label>Категорија<select name="category">${(tx?.type === 'Приход' ? ['Приход', ...categories] : categories).map(c => `<option ${tx?.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label>Рачун<select name="account">${accounts.map(c => `<option ${tx?.account === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div><label>Датум<input name="date" type="date" required value="${tx?.date ?? `${new Date().toISOString().slice(0, 7)}-${String(new Date().getDate()).padStart(2, '0')}`}"></label><label>Напомена<input name="note" maxlength="90" value="${esc(tx?.note ?? '')}" placeholder="Кратак опис плаћања"></label><div class="dialog-actions">${tx ? `<button type="button" class="text-button danger" data-delete-tx="${tx.id}">Обриши</button>` : ''}<button class="button primary" type="submit">Сачувај унос</button></div></form></dialog>`;
}

export function makeTransaction(form, old) {
  const values = new FormData(form); const amount = Number(values.get('amount'));
  if (!Number.isSafeInteger(amount) || amount < 1) throw new Error('Унесите позитиван износ у целим динарима.');
  const type = String(values.get('type')); const category = type === 'Приход' ? 'Приход' : String(values.get('category'));
  return { id: old?.id ?? uid(), type, category, amount, date: String(values.get('date')), account: String(values.get('account')), note: String(values.get('note')).trim() || category };
}

export function updateTransactionTable(container, data, filter = '', type = '') {
  const table = container.querySelector('.table-wrap');
  if (!table) return;
  const holder = document.createElement('div');
  holder.innerHTML = transactionTable(data, filter, type);
  table.replaceWith(holder.querySelector('.table-wrap'));
}
