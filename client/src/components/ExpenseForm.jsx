import { useState } from 'react';
import { createExpense, updateExpense, parseError } from '../api/expenses';

// Keep in sync with CATEGORIES in server/src/models/Expense.js
const CATEGORIES = [
  'Food', 'Transport', 'Housing', 'Utilities',
  'Health', 'Entertainment', 'Shopping', 'Other',
];

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = { title: '', amount: '', category: 'Food', date: today(), note: '' };

// Converts a saved expense into form values (date becomes YYYY-MM-DD)
const toFormValues = (expense) => ({
  title: expense.title,
  amount: String(expense.amount),
  category: expense.category,
  date: expense.date.slice(0, 10),
  note: expense.note || '',
});

// Client-side checks: they give instant feedback, but the server is still the real authority
const validate = (values) => {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Title is required';
  else if (values.title.length > 100) errors.title = 'Title cannot exceed 100 characters';

  if (values.amount === '') errors.amount = 'Amount is required';
  else if (!/^\d+(\.\d{1,2})?$/.test(values.amount) || Number(values.amount) <= 0)
    errors.amount = 'Enter an amount greater than 0 with at most 2 decimals';

  if (!values.date) errors.date = 'Date is required';
  if (values.note.length > 500) errors.note = 'Note cannot exceed 500 characters';
  return errors;
};

export default function ExpenseForm({ expense, onSaved, onCancel }) {
  const isEditing = Boolean(expense);
  const [values, setValues] = useState(isEditing ? toFormValues(expense) : emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    const payload = { ...values, title: values.title.trim(), amount: Number(values.amount) };
    setSaving(true);
    setServerError('');
    try {
      if (isEditing) await updateExpense(expense._id, payload);
      else await createExpense(payload);
      if (!isEditing) setValues({ ...emptyForm, date: today() });
      onSaved();
    } catch (err) {
      const parsed = parseError(err);
      setErrors(parsed.fields);
      // Show a general banner only if the server gave no field-level errors
      setServerError(Object.keys(parsed.fields).length ? '' : parsed.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>{isEditing ? 'Edit expense' : 'Add expense'}</h2>
      {serverError && <div className="error-banner">{serverError}</div>}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" value={values.title} onChange={handleChange} maxLength={100} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="field">
        <label htmlFor="amount">Amount</label>
        <input id="amount" name="amount" inputMode="decimal" value={values.amount} onChange={handleChange} />
        {errors.amount && <span className="field-error">{errors.amount}</span>}
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={values.category} onChange={handleChange}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {errors.category && <span className="field-error">{errors.category}</span>}
      </div>

      <div className="field">
        <label htmlFor="date">Date</label>
        <input id="date" name="date" type="date" value={values.date} onChange={handleChange} />
        {errors.date && <span className="field-error">{errors.date}</span>}
      </div>

      <div className="field">
        <label htmlFor="note">Note (optional)</label>
        <textarea id="note" name="note" rows={2} value={values.note} onChange={handleChange} maxLength={500} />
        {errors.note && <span className="field-error">{errors.note}</span>}
      </div>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : isEditing ? 'Update' : 'Add expense'}
      </button>{' '}
      {isEditing && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}