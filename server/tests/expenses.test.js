require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { Expense } = require('../src/models/Expense');

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST;
  // Safety guard: these tests delete every expense, so never run them on real data
  if (!uri || !uri.includes('-test')) {
    throw new Error('MONGO_URI_TEST must be set and point to a database ending in "-test"');
  }
  await mongoose.connect(uri);
});

afterEach(async () => {
  await Expense.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
});

const valid = { title: 'Lunch', amount: 250, category: 'Food', date: '2026-12-10' };

describe('POST /api/expenses', () => {
  it('creates an expense and stores it in the database', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });

  it('rejects invalid input with field-level errors', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: '', amount: -5, category: 'Nope' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'amount', 'category']));
    expect(await Expense.countDocuments()).toBe(0);
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await Expense.create([
      { title: 'Lunch', amount: 100, category: 'Food', date: '2026-12-10' },
      { title: 'Bus', amount: 50, category: 'Transport', date: '2026-12-11' },
      { title: 'Old meal', amount: 80, category: 'Food', date: '2026-11-05' },
    ]);
  });

  it('returns all expenses, newest first', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body[0].title).toBe('Bus');
  });

  it('filters by category and month', async () => {
    const res = await request(app).get('/api/expenses?category=Food&month=2026-12');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Lunch');
  });

  it('rejects a bad month format', async () => {
    const res = await request(app).get('/api/expenses?month=2026-13');
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/expenses/:id', () => {
  it('updates an expense', async () => {
    const created = await Expense.create(valid);
    const res = await request(app)
      .put(`/api/expenses/${created._id}`)
      .send({ ...valid, amount: 300 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(300);
    expect((await Expense.findById(created._id)).amount).toBe(300);
  });

  it('returns 404 for a missing id and 400 for a malformed id', async () => {
    const missing = await request(app)
      .put(`/api/expenses/${new mongoose.Types.ObjectId()}`)
      .send(valid);
    expect(missing.status).toBe(404);

    const malformed = await request(app).put('/api/expenses/123').send(valid);
    expect(malformed.status).toBe(400);
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('deletes an expense', async () => {
    const created = await Expense.create(valid);
    const res = await request(app).delete(`/api/expenses/${created._id}`);
    expect(res.status).toBe(200);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it('returns 404 when it does not exist', async () => {
    const res = await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/expenses/summary', () => {
  it('totals spending per category', async () => {
    await Expense.create([
      { title: 'A', amount: 100.1, category: 'Food' },
      { title: 'B', amount: 50.2, category: 'Food' },
      { title: 'C', amount: 20, category: 'Transport' },
    ]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(170.3);
    expect(res.body.count).toBe(3);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 150.3, count: 2 });
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});