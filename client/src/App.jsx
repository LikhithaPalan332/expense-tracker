import { useEffect, useState } from 'react';
import { getExpenses, deleteExpense, parseError } from './api/expenses';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // the expense being edited, or null

  const loadExpenses = async () => {
    try {
      setError('');
      setExpenses(await getExpenses());
    } catch (err) {
      setError(parseError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleSaved = async () => {
    setEditing(null);
    await loadExpenses();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpense(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      await loadExpenses();
    } catch (err) {
      setError(parseError(err).message);
    }
  };

  return (
    <div className="container">
      <h1>Expense Tracker</h1>
      {error && <div className="error-banner">{error}</div>}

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