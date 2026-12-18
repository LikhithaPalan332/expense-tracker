const formatAmount = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

// Dates are stored as UTC, so format in UTC to avoid the day shifting by timezone
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) return <p className="muted">Loading expenses...</p>;
  if (expenses.length === 0) return <p className="muted">No expenses found.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Title</th>
          <th>Category</th>
          <th className="amount">Amount</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e._id}>
            <td>{formatDate(e.date)}</td>
            <td>
              {e.title}
              {e.note && <div className="muted">{e.note}</div>}
            </td>
            <td>{e.category}</td>
            <td className="amount">{formatAmount(e.amount)}</td>
            <td>
              <button onClick={() => onEdit(e)}>Edit</button>{' '}
              <button className="danger" onClick={() => onDelete(e)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}