const formatAmount = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

export default function Summary({ summary }) {
  if (!summary) return <p className="muted">Loading summary...</p>;
  if (summary.count === 0) return <p className="muted">No spending to summarise.</p>;

  return (
    <div>
      <h2>Summary</h2>
      <p>
        <strong>{formatAmount(summary.total)}</strong> across {summary.count}{' '}
        {summary.count === 1 ? 'expense' : 'expenses'}
      </p>
      <table>
        <thead>
          <tr>
            <th>Category</th>
            <th className="amount">Count</th>
            <th className="amount">Total</th>
            <th className="amount">Share</th>
          </tr>
        </thead>
        <tbody>
          {summary.byCategory.map((c) => (
            <tr key={c.category}>
              <td>{c.category}</td>
              <td className="amount">{c.count}</td>
              <td className="amount">{formatAmount(c.total)}</td>
              <td className="amount">{Math.round((c.total / summary.total) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}