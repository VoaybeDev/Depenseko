import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import initSqlJs from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm';

// Implémentation pour les plateformes mobiles (Capacitor)
class MobileSQLiteService {
	constructor() {
		this.sqlite = new SQLiteConnection(CapacitorSQLite);
		this.db = null;
		this.initialized = false;
		this.initializing = false;
		this.initError = null;
	}

	async init() {
		if (this.initialized) return;

		if (this.initializing) {
			while (this.initializing && !this.initialized && !this.initError) {
				await new Promise(r => setTimeout(r, 100));
			}
			if (this.initialized) return;
			if (this.initError) throw this.initError;
		}

		this.initializing = true;
		this.initError = null;

		try {
			this.db = await this.sqlite.createConnection(
				'depenseko_db',
				false,
				'no-encryption',
				1,
				false
			);

			await this.db.open();

			const schema = `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS budgets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          initial_amount REAL NOT NULL,
          current_amount REAL NOT NULL,
          currency TEXT DEFAULT 'MGA',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          budget_id INTEGER NOT NULL,
          amount REAL NOT NULL,
          description TEXT,
          category TEXT,
          transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          icon TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_transactions_budget ON transactions(budget_id);
        CREATE INDEX IF NOT EXISTS idx_budgets_user ON budgets(user_id);
        CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_id);
      `;

			await this.db.execute(schema);

			await this.db.execute('PRAGMA foreign_keys = ON');
			this.initialized = true;
		} catch (err) {
			console.error('Initialization error:', err);
			this.initError = err;

			throw err;
		} finally {
			this.initializing = false;
		}
	}

	async close() {
		if (this.db) {
			await this.sqlite.closeConnection('depenseko_db');
			this.db = null;
		}
		this.initialized = false;
	}

	isReady() {
		return this.initialized;
	}

	async execute(queryOrTable, data) {
		if (!this.initialized) await this.init();

		if (!this.db) {
			throw new Error('Database not initialized');
		}
		const { sql, values } = this._parseQuery(queryOrTable, data);
		const result = await this.db.run(sql, values);
		return { ...result, lastId: result.changes?.lastId };
	}

	async query(queryOrTable, keyOrIndexQuery) {
		if (!this.initialized) await this.init();

		if (!this.db) {
			throw new Error('Database not initialized');
		}
		const { sql, values } = this._parseQuery(queryOrTable, keyOrIndexQuery);
		return this.db.query(sql, values);
	}

	_parseQuery(sql, params) {
		if (Array.isArray(params)) {
			return { sql, values: params };
		}
		if (typeof params === 'object' && params !== null) {
			const cols = Object.keys(params);
			const placeholders = cols.map(() => '?').join(',');
			const values = Object.values(params);

			return {
				sql: `INSERT OR REPLACE INTO ${sql} (${cols.join(',')}) VALUES (${placeholders})`,
				values
			};
		}
		if (params !== null && params !== undefined) {
			return {
				sql: `${sql} WHERE id = ?`,
				values: [params]
			};
		}
		return { sql, values: [] };
	}
}

// Implémentation pour le web (avec sql.js)
class WebStorageService {
	constructor() {
		this.db = null;
		this.initialized = false;
		this.initializing = null;
	}

	async init() {
		if (this.initialized) return;
		if (!this.initializing) {
			this.initializing = this.open().finally(() => { this.initializing = null; });
		}
		return this.initializing;
	}

	async open() {
		const SQL = await initSqlJs({
			locateFile: () => sqlWasmUrl
		});

		const savedDb = localStorage.getItem('depenseko_db');
		if (savedDb) {
			const uint8array = new Uint8Array(JSON.parse(savedDb));
			this.db = new SQL.Database(uint8array);
		} else {
			this.db = new SQL.Database();
			const schema = `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS budgets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          initial_amount REAL NOT NULL,
          current_amount REAL NOT NULL,
          currency TEXT DEFAULT 'MGA',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          budget_id INTEGER NOT NULL,
          amount REAL NOT NULL,
          description TEXT,
          category TEXT,
          transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          icon TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_transactions_budget ON transactions(budget_id);
        CREATE INDEX IF NOT EXISTS idx_budgets_user ON budgets(user_id);
        CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_id);
      `;
			this.db.run(schema);
		}

		this.db.run('PRAGMA foreign_keys = ON');
		this.initialized = true;
	}

	async close() {
		if (this.db) {
			const data = this.db.export();
			localStorage.setItem('depenseko_db', JSON.stringify(Array.from(data)));
			this.db.close();
			this.db = null;
		}
		this.initialized = false;
	}

	isReady() {
		return this.initialized;
	}

	async execute(sql, params = []) {
		if (!this.initialized) await this.init();

		this.db.run(sql, params);
		const lastId = this.db.exec('SELECT last_insert_rowid()')[0].values[0][0];
		const data = this.db.export();
		// SQL.js export reopens the database and resets connection pragmas.
		this.db.run('PRAGMA foreign_keys = ON');
		localStorage.setItem('depenseko_db', JSON.stringify(Array.from(data)));
		return { lastId };
	}

	async query(sql, params = []) {
		if (!this.initialized) await this.init();

		const stmt = this.db.prepare(sql);
		stmt.bind(params);
		const values = [];
		while (stmt.step()) {
			const row = stmt.getAsObject();
			values.push(row);
		}
		stmt.free();
		return { values };
	}
}

// Fabrique pour obtenir l'implémentation appropriée
class DatabaseService {
	constructor() {
		this.dbImplementation = Capacitor.getPlatform() === 'web'
			? new WebStorageService()
			: new MobileSQLiteService();
	}

	async init() {
		return this.dbImplementation.init();
	}

	async close() {
		return this.dbImplementation.close();
	}

	isReady() {
		return this.dbImplementation.isReady();
	}

	async execute(queryOrTable, data) {
		return this.dbImplementation.execute(queryOrTable, data);
	}

	async query(queryOrTable, keyOrIndexQuery) {
		return this.dbImplementation.query(queryOrTable, keyOrIndexQuery);
	}
}

const databaseService = new DatabaseService();
export default databaseService;
