// Keep in sync with CATEGORIES in server/src/models/Expense.js
const CATEGORIES = [
  'Food', 'Transport', 'Housing', 'Utilities',
  'Health', 'Entertainment', 'Shopping', 'Other',
];

export default function Filters({ filters, onChange }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...filters, [name]: value });
  };

  const hasFilters = filters.category || filters.month;

  return (
    <div className="filters">
      <div className="field">
        <label htmlFor="filter-category">Category</label>
        <select id="filter-category" name="category" value={filters.category} onChange={handleChange}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-month">Month</label>
        <input id="filter-month" name="month" type="month" value={filters.month} onChange={handleChange} />
      </div>

      {hasFilters && (
        <button type="button" onClick={() => onChange({ category: '', month: '' })}>
          Clear filters
        </button>
      )}
    </div>
  );
}