import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SourceTextModule, SyntheticModule, createContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import initSqlJs from 'sql.js';

async function loadServices({ storage = new Map(), platform = 'web' } = {}) {
  const nativeDb = new (await initSqlJs()).Database();
  const connection = {
    async open() {},
    async execute(sql) { nativeDb.run(sql); },
    async run(sql, values) {
      nativeDb.run(sql, values);
      return { changes: { lastId: nativeDb.exec('SELECT last_insert_rowid()')[0].values[0][0] } };
    },
    async query(sql, values) {
      const stmt = nativeDb.prepare(sql);
      try {
        stmt.bind(values);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        return { values: rows };
      } finally {
        stmt.free();
      }
    },
  };
  const context = createContext({
    console, TextEncoder, Uint8Array, crypto: webcrypto, setTimeout,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key),
    },
  });
  const stubs = {
    '@capacitor/core': { Capacitor: { getPlatform: () => platform } },
    '@capacitor-community/sqlite': {
      CapacitorSQLite: {},
      SQLiteConnection: class {
        async createConnection() { return connection; }
        async closeConnection() {}
      },
    },
    'sql.js': { default: () => initSqlJs() },
    'sql.js/dist/sql-wasm.wasm': { default: 'test.wasm' },
  };
  const modules = new Map();
  async function load(name) {
    if (modules.has(name)) return modules.get(name);
    let module;
    if (stubs[name]) {
      const values = stubs[name];
      module = new SyntheticModule(Object.keys(values), function () {
        for (const [key, value] of Object.entries(values)) this.setExport(key, value);
      }, { context });
    } else {
      const source = await readFile(new URL(`../src/services/${name}.js`, import.meta.url), 'utf8');
      module = new SourceTextModule(source, { context, identifier: name });
    }
    modules.set(name, module);
    await module.link(specifier => load(specifier.startsWith('./') ? specifier.slice(2).replace(/\.js$/, '') : specifier));
    return module;
  }
  const budgetModule = await load('BudgetService');
  await budgetModule.evaluate();
  return {
    db: modules.get('DatabaseService').namespace.default,
    auth: modules.get('AuthService').namespace.default,
    budgets: budgetModule.namespace.default,
  };
}

for (const platform of ['web', 'android']) {
  test(`${platform}: account, budgets, transactions and categories share usable IDs`, async () => {
    const { db, auth, budgets } = await loadServices({ platform });
    const user = await auth.register('alice', 'test-password');
    assert.ok(user.id);
    const budget = await budgets.createBudget('Courses', 100, 'MGA');
    assert.ok(budget.id);
    const expense = await budgets.addTransaction(budget.id, -25, 'Riz', 'Alimentation');
    assert.ok(expense.id);
    assert.equal((await budgets.getBudgetById(budget.id)).current_amount, 75);
    await budgets.updateTransaction(expense.id, { amount: -30 });
    assert.equal((await budgets.getBudgetById(budget.id)).current_amount, 70);
    await budgets.deleteTransaction(expense.id);
    assert.equal((await budgets.getBudgetById(budget.id)).current_amount, 100);
    assert.ok((await budgets.createCategory('Salaire', 'income')).id);
    await budgets.addTransaction(budget.id, 10, 'Gain', 'Salaire');
    await budgets.deleteBudget(budget.id);
    assert.equal((await db.query('SELECT * FROM transactions')).values.length, 0);
    auth.logout();
    await auth.login('alice', 'test-password');
    assert.equal(auth.getCurrentUser().id, user.id);
    await db.close();
  });
}

test('web: writes survive a fresh app instance without an explicit close', async () => {
  const storage = new Map();
  const first = await loadServices({ storage });
  await Promise.all([first.db.init(), first.db.init(), first.db.init()]);
  await first.auth.register('bob', 'test-password');
  const budget = await first.budgets.createBudget('Transport', 50);
  await first.budgets.addTransaction(budget.id, -10, 'Bus', 'Transport');

  const reloaded = await loadServices({ storage });
  await reloaded.auth.checkAuth();
  assert.equal((await reloaded.budgets.getBudgetById(budget.id)).current_amount, 40);
  assert.equal((await reloaded.budgets.getTransactions(budget.id)).length, 1);
  await first.db.close();
  await reloaded.db.close();
});
