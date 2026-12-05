import databaseService from './DatabaseService';
import authService from './AuthService';

class BudgetService {
    async createBudget(name, initialAmount, currency = 'MGA') {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const result = await databaseService.execute(
                'INSERT INTO budgets (user_id, name, initial_amount, current_amount, currency) VALUES (?, ?, ?, ?, ?)',
                [currentUser.id, name, initialAmount, initialAmount, currency]
            );

            const insertedId = result.lastId;

            return {
                id: insertedId,
                user_id: currentUser.id,
                name,
                initial_amount: initialAmount,
                current_amount: initialAmount,
                currency
            };
        } catch (error) {
            console.error('Error creating budget:', error);
            throw error;
        }
    }

    async getBudgets() {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const result = await databaseService.query(
                'SELECT * FROM budgets WHERE user_id = ? ORDER BY created_at DESC',
                [currentUser.id]
            );

            return result.values || [];
        } catch (error) {
            console.error('Error fetching budgets:', error);
            throw error;
        }
    }

    async getBudgetById(budgetId) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const result = await databaseService.query(
                'SELECT * FROM budgets WHERE id = ? AND user_id = ?',
                [budgetId, currentUser.id]
            );

            if (!result.values || result.values.length === 0) {
                throw new Error('Budget non trouvé');
            }

            return result.values[0];
        } catch (error) {
            console.error('Error fetching budget:', error);
            throw error;
        }
    }

    async updateBudget(budgetId, data) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const budget = await this.getBudgetById(budgetId);

            let query = 'UPDATE budgets SET ';
            const params = [];
            const fields = [];

            if (data.name !== undefined) {
                fields.push('name = ?');
                params.push(data.name);
            }

            if (data.initial_amount !== undefined) {
                fields.push('initial_amount = ?');
                params.push(data.initial_amount);

                const diff = data.initial_amount - budget.initial_amount;
                fields.push('current_amount = current_amount + ?');
                params.push(diff);
            }

            if (data.currency !== undefined) {
                fields.push('currency = ?');
                params.push(data.currency);
            }

            if (fields.length === 0) {
                return budget;
            }

            query += fields.join(', ') + ' WHERE id = ? AND user_id = ?';
            params.push(budgetId, currentUser.id);

            await databaseService.execute(query, params);

            return await this.getBudgetById(budgetId);
        } catch (error) {
            console.error('Error updating budget:', error);
            throw error;
        }
    }

    async deleteBudget(budgetId) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            await this.getBudgetById(budgetId);

            await databaseService.execute(
                'DELETE FROM budgets WHERE id = ? AND user_id = ?',
                [budgetId, currentUser.id]
            );

            return true;
        } catch (error) {
            console.error('Error deleting budget:', error);
            throw error;
        }
    }

    async addTransaction(budgetId, amount, description, category, transactionDate = new Date()) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            await this.getBudgetById(budgetId);

            const formattedDate = transactionDate instanceof Date
                ? transactionDate.toISOString()
                : transactionDate;

            const executeResult = await databaseService.execute(
                'INSERT INTO transactions (budget_id, amount, description, category, transaction_date) VALUES (?, ?, ?, ?, ?)',
                [budgetId, amount, description, category, formattedDate]
            );
            const insertedId = executeResult.lastId;
            if (!insertedId) {
                throw new Error('Impossible de récupérer l’ID de la transaction insérée');
            }

            await databaseService.execute(
                'UPDATE budgets SET current_amount = current_amount + ? WHERE id = ?',
                [amount, budgetId]
            );

            const transactionResult = await databaseService.query(
                'SELECT * FROM transactions WHERE id = ?',
                [insertedId]
            );

            if (!transactionResult.values || transactionResult.values.length === 0) {
                throw new Error('Erreur lors de la création de la transaction');
            }

            return transactionResult.values[0];
        } catch (error) {
            console.error('Error adding transaction:', error);
            throw error;
        }
    }

    async getTransactions(budgetId, options = {}) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            await this.getBudgetById(budgetId);

            let query = 'SELECT * FROM transactions WHERE budget_id = ?';
            const params = [budgetId];

            if (options.startDate) {
                query += ' AND transaction_date >= ?';
                params.push(options.startDate);
            }

            if (options.endDate) {
                query += ' AND transaction_date <= ?';
                params.push(options.endDate);
            }

            if (options.category) {
                query += ' AND category = ?';
                params.push(options.category);
            }

            query += ' ORDER BY transaction_date ' + (options.sortOrder === 'asc' ? 'ASC' : 'DESC');

            if (options.limit) {
                query += ' LIMIT ?';
                params.push(options.limit);

                if (options.offset) {
                    query += ' OFFSET ?';
                    params.push(options.offset);
                }
            }

            const result = await databaseService.query(query, params);
            return result.values || [];
        } catch (error) {
            console.error('Error fetching transactions:', error);
            throw error;
        }
    }

    async getTransactionById(transactionId) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const result = await databaseService.query(`
        SELECT t.*
        FROM transactions t
        JOIN budgets b ON t.budget_id = b.id
        WHERE t.id = ? AND b.user_id = ?
      `, [transactionId, currentUser.id]);

            if (!result.values || result.values.length === 0) {
                throw new Error('Transaction non trouvée');
            }

            return result.values[0];
        } catch (error) {
            console.error('Error fetching transaction:', error);
            throw error;
        }
    }

    async updateTransaction(transactionId, data) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const transaction = await this.getTransactionById(transactionId);

            let query = 'UPDATE transactions SET ';
            const fields = [];
            const params = [];

            let amountDiff = 0;
            if (data.amount !== undefined && data.amount !== transaction.amount) {
                amountDiff = data.amount - transaction.amount;
                fields.push('amount = ?');
                params.push(data.amount);
            }

            if (data.description !== undefined) {
                fields.push('description = ?');
                params.push(data.description);
            }

            if (data.category !== undefined) {
                fields.push('category = ?');
                params.push(data.category);
            }

            if (data.transaction_date !== undefined) {
                fields.push('transaction_date = ?');
                params.push(data.transaction_date);
            }

            if (fields.length === 0) {
                return transaction;
            }

            query += fields.join(', ') + ' WHERE id = ?';
            params.push(transactionId);

            await databaseService.execute(query, params);

            if (amountDiff !== 0) {
                await databaseService.execute(
                    'UPDATE budgets SET current_amount = current_amount + ? WHERE id = ?',
                    [amountDiff, transaction.budget_id]
                );
            }

            return await this.getTransactionById(transactionId);
        } catch (error) {
            console.error('Error updating transaction:', error);
            throw error;
        }
    }

    async deleteTransaction(transactionId) {
        try {

            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const transaction = await this.getTransactionById(transactionId);

            await databaseService.execute(
                'DELETE FROM transactions WHERE id = ?',
                [transactionId]
            );

            await databaseService.execute(
                'UPDATE budgets SET current_amount = current_amount - ? WHERE id = ?',
                [transaction.amount, transaction.budget_id]
            );

            return true;
        } catch (error) {
            console.error(`Error deleting transaction: ${transactionId}`, error);
            throw error;
        }
    }

    async createCategory(name, type, icon = null) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            const result = await databaseService.execute(
                'INSERT INTO categories (user_id, name, type, icon) VALUES (?, ?, ?, ?)',
                [currentUser.id, name, type, icon]
            );
            const insertedId = result.lastId;

            return {
                id: insertedId,
                user_id: currentUser.id,
                name,
                type,
                icon
            };
        } catch (error) {
            console.error('Error creating category:', error);
            throw error;
        }
    }

    async getCategories(type = null) {
        try {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('Utilisateur non connecté');
            }

            let query = 'SELECT * FROM categories WHERE user_id = ?';
            const params = [currentUser.id];

            if (type) {
                query += ' AND type = ?';
                params.push(type);
            }

            query += ' ORDER BY name ASC';

            const result = await databaseService.query(query, params);
            return result.values || [];
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    }
}

const budgetService = new BudgetService();

export default budgetService;
