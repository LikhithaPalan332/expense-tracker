import { useEffect, useState } from 'react';
import { getExpenses, getSummary, deleteExpense, parseError } from './api/expenses';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import Filters from './components/Filters';
import Summary from './components/Summary';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // the expense being edited, or null
  const [filters, setFilters] = useState({ category: '', month: '' });
  const [reloadCount, setReloadCount] = useState(0); // bump to refetch after a change

  const reload = () => setReloadCount((n) => n + 1);

  useEffect(() => {
    // Set to true when filters change or the component unmounts,
    // so a slow, outdated response is thrown away instead of shown
    let ignore = false;
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));

    Promise.all([getExpenses(params), getSummary(params)])
      .then(([list, sum]) => {
        if (ignore) return;
        setExpenses(list);
        setSummary(sum);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(parseError(err).message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filters, reloadCount]);

  const handleSaved = () => {
    setEditing(null);
    reload();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpense(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      reload();
    } catch (err) {
      setError(parseError(err).message);
    }
  };

  return (
    <div className="container">
      <h1>Expense Tracker</h1>
      {error && <div className="error-banner">{error}</div>}

      <div className="card">
        <Summary summary={summary} />
      </div>

      <div className="card">
        {/* key forces a fresh form when switching between add and different edits */}
        <ExpenseForm
          key={editing?._id || 'new'}
          expense={editing}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      </div>

      <div className="card">
        <Filters filters={filters} onChange={setFilters} />
      </div>

      <div className="card">
        <ExpenseList
          expenses={expenses}
          loading={loading}
          onEdit={setEditing}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}