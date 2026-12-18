import { useEffect, useState } from 'react';
import { getExpenses, deleteExpense, parseError } from './api/expenses';
import ExpenseList from './components/ExpenseList';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await deleteExpense(expense._id);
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
        <ExpenseList
          expenses={expenses}
          loading={loading}
          onEdit={(e) => console.log('edit (not wired yet)', e)}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}