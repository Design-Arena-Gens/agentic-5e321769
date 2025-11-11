'use client';

import { useEffect, useMemo, useState } from 'react';

const defaultExpenses = [
  { id: '1', title: 'Groceries', category: 'Food', amount: 82.45, date: '2024-05-03', notes: 'Weekly essentials' },
  { id: '2', title: 'Metro pass', category: 'Transport', amount: 48.0, date: '2024-05-01', notes: 'May commuting' },
  { id: '3', title: 'Coffee with friends', category: 'Leisure', amount: 18.75, date: '2024-04-28', notes: 'Weekend catch-up' },
  { id: '4', title: 'Electricity bill', category: 'Utilities', amount: 96.2, date: '2024-04-21', notes: 'Monthly payment' }
];

const categories = ['Food', 'Transport', 'Housing', 'Utilities', 'Health', 'Leisure', 'Other'];

const storageKey = 'expense-dashboard-data-v1';

const formatCurrency = value =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(value);

const formatDate = value =>
  new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(value));

export default function Page() {
  const [expenses, setExpenses] = useState(defaultExpenses);
  const [filterMonth, setFilterMonth] = useState('current');
  const [formData, setFormData] = useState({
    title: '',
    category: categories[0],
    amount: '',
    date: '',
    notes: ''
  });

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setExpenses(parsed);
        }
      } catch (error) {
        console.error('Failed to parse stored expenses', error);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(expenses));
  }, [expenses]);

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${now.getMonth() + 1}`;
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthKey = `${previousMonth.getFullYear()}-${previousMonth.getMonth() + 1}`;

  const filteredExpenses = useMemo(() => {
    if (filterMonth === 'all') return expenses;
    const target = filterMonth === 'previous' ? previousMonthKey : currentMonthKey;
    return expenses.filter(exp => {
      const timestamp = new Date(exp.date);
      const key = `${timestamp.getFullYear()}-${timestamp.getMonth() + 1}`;
      return key === target;
    });
  }, [expenses, filterMonth, currentMonthKey, previousMonthKey]);

  const monthlyTotal = useMemo(() => {
    if (filterMonth === 'all') {
      return expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    }
    return filteredExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenses, filteredExpenses, filterMonth]);

  const categoryTotals = useMemo(() => {
    return filteredExpenses.reduce((acc, item) => {
      const category = item.category || 'Other';
      acc[category] = (acc[category] || 0) + Number(item.amount || 0);
      return acc;
    }, {});
  }, [filteredExpenses]);

  const topCategories = useMemo(() => {
    const entries = Object.entries(categoryTotals);
    return entries
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([category, amount]) => ({ category, amount }));
  }, [categoryTotals]);

  const handleChange = event => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = event => {
    event.preventDefault();
    if (!formData.title || !formData.amount || !formData.date) return;

    const newExpense = {
      id: crypto.randomUUID(),
      title: formData.title,
      category: formData.category,
      amount: Number(formData.amount),
      date: formData.date,
      notes: formData.notes
    };

    setExpenses(prev => [newExpense, ...prev]);
    setFormData({ title: '', category: categories[0], amount: '', date: '', notes: '' });
  };

  const handleClear = () => {
    setExpenses([]);
    window.localStorage.removeItem(storageKey);
  };

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Expense Dashboard</h1>
          <p>Track your daily spending and highlight trends at a glance.</p>
        </div>
        <div className="filters">
          <select value={filterMonth} onChange={event => setFilterMonth(event.target.value)}>
            <option value="current">This month</option>
            <option value="previous">Last month</option>
            <option value="all">All time</option>
          </select>
          <button type="button" onClick={handleClear} className="secondary">
            Clear data
          </button>
        </div>
      </header>

      <section className="grid">
        <article className="card highlight">
          <h2>Total spending</h2>
          <p className="metric">{formatCurrency(monthlyTotal)}</p>
          <span className="muted">
            {filterMonth === 'all' ? 'Across all tracked expenses' : 'Based on selected month'}
          </span>
        </article>

        <article className="card">
          <h2>Top categories</h2>
          <div className="stack">
            {topCategories.length === 0 ? (
              <span className="muted">No expenses recorded yet.</span>
            ) : (
              topCategories.map(item => (
                <div key={item.category} className="row">
                  <span>{item.category}</span>
                  <span>{formatCurrency(item.amount)}</span>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="card">
          <h2>Monthly focus</h2>
          <p className="muted">
            Add consistent notes to capture the why behind purchases. Revisit weekly to keep your priority spend front of mind.
          </p>
        </article>
      </section>

      <section className="split">
        <form className="card form" onSubmit={handleSubmit}>
          <h2>Add expense</h2>
          <label>
            <span>Title</span>
            <input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Dinner out" />
          </label>
          <div className="columns">
            <label>
              <span>Amount</span>
              <input
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="0.00"
                type="number"
                step="0.01"
                min="0"
              />
            </label>
            <label>
              <span>Date</span>
              <input name="date" value={formData.date} onChange={handleChange} type="date" />
            </label>
          </div>
          <label>
            <span>Category</span>
            <select name="category" value={formData.category} onChange={handleChange}>
              {categories.map(cat => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Notes</span>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Optional context"
              rows={3}
            />
          </label>
          <button type="submit" className="primary">
            Add expense
          </button>
        </form>

        <div className="card table">
          <div className="table-head">
            <h2>Recent activity</h2>
            <span className="muted">{filteredExpenses.length} items</span>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Notes</th>
                  <th className="numeric">Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty">
                      Nothing to show yet. Add your first expense to get started.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map(item => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>{item.category}</td>
                      <td className="notes">{item.notes || '—'}</td>
                      <td className="numeric">{formatCurrency(item.amount)}</td>
                      <td>{formatDate(item.date)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
