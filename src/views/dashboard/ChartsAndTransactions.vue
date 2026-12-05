<template>
	<div class="charts-transactions-container">
		<!-- Statistiques et graphiques -->
		<div class="stats-container">
			<div class="section-header">
				<h2>Statistiques</h2>
			</div>

			<div class="stats-grid">
				<div class="stat-card">
					<div class="stat-title">Total des budgets</div>
					<div class="stat-value">{{ formatCurrency(totalBudgetAmount) }}</div>
				</div>
				<div class="stat-card">
					<div class="stat-title">Dépenses totales</div>
					<div class="stat-value expense-value">{{ formatCurrency(totalExpenses) }}</div>
				</div>
				<div class="stat-card">
					<div class="stat-title">Revenus totaux</div>
					<div class="stat-value income-value">{{ formatCurrency(totalIncome) }}</div>
				</div>
				<div class="stat-card">
					<div class="stat-title">Solde total</div>
					<div class="stat-value" :class="{ 'positive': netBalance >= 0, 'negative': netBalance < 0 }">
						{{ formatCurrency(netBalance) }}
					</div>
				</div>
			</div>

			<!-- Graphique des dépenses/revenus par catégorie -->
			<div class="chart-container">
				<div class="chart-header">
					<h3>Répartition par catégorie</h3>
					<div class="chart-tabs">
						<button @click="switchChartTab('expenses')" :class="{ active: activeChartTab === 'expenses' }">
							Dépenses
						</button>
						<button @click="switchChartTab('income')" :class="{ active: activeChartTab === 'income' }">
							Revenus
						</button>
					</div>
				</div>
				<div v-if="loadingCharts" class="loading-indicator">
					<div class="spinner"></div>
					<span>Chargement des données...</span>
				</div>
				<div v-else-if="hasCategoryData" class="chart-wrapper">
					<canvas ref="categoryChart"></canvas>
				</div>
				<div v-else class="no-data">
					<p>Aucune donnée disponible pour créer le graphique</p>
				</div>
			</div>

			<!-- Graphique de l'évolution sur le temps -->
			<div class="chart-container">
				<div class="chart-header">
					<h3>Évolution des transactions</h3>
					<div class="period-selector">
						<select v-model="selectedPeriod" @change="updateTimeChart">
							<option value="7">7 derniers jours</option>
							<option value="30">30 derniers jours</option>
							<option value="90">3 derniers mois</option>
							<option value="365">12 derniers mois</option>
						</select>
					</div>
				</div>
				<div v-if="loadingCharts" class="loading-indicator">
					<div class="spinner"></div>
					<span>Chargement des données...</span>
				</div>
				<div v-else-if="hasTimeData" class="chart-wrapper">
					<canvas ref="timeChart"></canvas>
				</div>
				<div v-else class="no-data">
					<p>Aucune donnée disponible pour créer le graphique</p>
				</div>
			</div>
		</div>

		<!-- Historique des transactions -->
		<div class="transactions-container">
			<div class="section-header">
				<h2>Historique des transactions</h2>
				<div class="transaction-filters">
					<select v-model="filterBudget" @change="loadTransactions">
						<option value="all">Tous les budgets</option>
						<option v-for="budget in budgets" :key="budget.id" :value="budget.id">
							{{ budget.name }}
						</option>
					</select>

					<select v-model="filterCategory" @change="loadTransactions">
						<option value="all">Toutes les catégories</option>
						<option v-for="category in availableCategories" :key="category" :value="category">
							{{ category }}
						</option>
					</select>

					<select v-model="filterType" @change="loadTransactions">
						<option value="all">Tous les types</option>
						<option value="expense">Dépenses</option>
						<option value="income">Revenus</option>
					</select>
				</div>
			</div>

			<div v-if="loading" class="loading-indicator">
				<div class="spinner"></div>
				<span>Chargement des transactions...</span>
			</div>

			<div v-else-if="transactions.length === 0" class="no-transactions">
				<p>Aucune transaction trouvée</p>
			</div>

			<div v-else class="transactions-list">
				<div v-for="(group, date) in groupedTransactions" :key="date" class="transaction-date-group">
					<div class="transaction-date">{{ formatDate(date) }}</div>

					<div v-for="transaction in group" :key="transaction.id" class="transaction-item"
						:class="{ 'expense': transaction.amount < 0, 'income': transaction.amount > 0 }">
						<div class="transaction-details">
							<div class="transaction-category">{{ transaction.category }}</div>
							<div class="transaction-description">{{ transaction.description }}</div>
							<div class="transaction-budget">{{ getBudgetName(transaction.budget_id) }}</div>
						</div>
						<div class="transaction-amount">
							{{ formatCurrency(transaction.amount) }}
						</div>
					</div>
				</div>

				<div v-if="hasMoreTransactions" class="load-more">
					<button @click="loadMoreTransactions" :disabled="loadingMore">
						<span v-if="!loadingMore">Charger plus</span>
						<span v-else>Chargement...</span>
					</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import budgetService from '@/services/BudgetService';
import Chart from 'chart.js/auto';

export default {
	name: 'ChartsAndTransactions',
	data() {
		return {
			budgets: [],
			transactions: [],
			categories: [],
			availableCategories: [],
			loading: true,
			loadingMore: false,
			loadingCharts: true,

			filterBudget: 'all',
			filterCategory: 'all',
			filterType: 'all',

			currentPage: 1,
			perPage: 20,
			hasMoreTransactions: false,

			totalBudgetAmount: 0,
			totalExpenses: 0,
			totalIncome: 0,
			netBalance: 0,

			activeChartTab: 'expenses',
			selectedPeriod: '30',
			categoryChart: null,
			timeChart: null,

			categoryData: {
				expenses: { labels: [], data: [] },
				income: { labels: [], data: [] }
			},
			timeData: {
				labels: [],
				expenses: [],
				income: []
			},
			hasCategoryData: false,
			hasTimeData: false
		};
	},
	computed: {
		groupedTransactions() {
			const grouped = {};
			this.transactions.forEach(transaction => {
				const date = transaction.transaction_date.split('T')[0];
				if (!grouped[date]) {
					grouped[date] = [];
				}
				grouped[date].push(transaction);
			});

			return Object.keys(grouped)
				.sort((a, b) => new Date(b) - new Date(a))
				.reduce((result, date) => {
					result[date] = grouped[date];
					return result;
				}, {});
		}
	},
	watch: {
		activeChartTab() {
			this.updateCategoryChart();
		}
	},
	async mounted() {
		await this.initialize();
	},
	methods: {
		async initialize() {
			try {
				const [budgetsResult, categoriesResult] = await Promise.all([
					budgetService.getBudgets(),
					budgetService.getCategories()
				]);

				this.budgets = budgetsResult;
				this.categories = categoriesResult;

				await this.extractCategoriesFromTransactions();

				await this.calculateStats();

				await this.loadTransactions();

				await this.prepareChartData();

				this.$nextTick(() => {
					this.renderCharts();
				});
			} catch (error) {
				console.error('Erreur lors de l\'initialisation:', error);
			}
		},

		async extractCategoriesFromTransactions() {
			try {
				const uniqueCategories = new Set();

				for (const budget of this.budgets) {
					const transactions = await budgetService.getTransactions(budget.id);
					transactions.forEach(transaction => {
						if (transaction.category) {
							uniqueCategories.add(transaction.category);
						}
					});
				}

				this.availableCategories = Array.from(uniqueCategories).sort();
			} catch (error) {
				console.error('Erreur lors de l\'extraction des catégories:', error);
			}
		},

		async loadTransactions() {
			try {
				this.loading = true;
				this.currentPage = 1;
				this.transactions = [];

				await this.fetchTransactions();
				this.loading = false;
			} catch (error) {
				console.error('Erreur lors du chargement des transactions:', error);
				this.loading = false;
			}
		},

		async loadMoreTransactions() {
			try {
				this.loadingMore = true;
				this.currentPage++;

				await this.fetchTransactions();
				this.loadingMore = false;
			} catch (error) {
				console.error('Erreur lors du chargement de plus de transactions:', error);
				this.loadingMore = false;
			}
		},

		async fetchTransactions() {
			const options = {
				limit: this.perPage,
				offset: (this.currentPage - 1) * this.perPage,
				sortOrder: 'desc'
			};

			if (this.filterCategory !== 'all') {
				options.category = this.filterCategory;
			}

			let newTransactions = [];

			if (this.filterBudget === 'all') {
				const requests = this.budgets.map(budget =>
					budgetService.getTransactions(budget.id, options)
				);

				const results = await Promise.all(requests);
				newTransactions = results.flat();

				newTransactions.sort((a, b) =>
					new Date(b.transaction_date) - new Date(a.transaction_date)
				);

				newTransactions = newTransactions.slice(0, this.perPage);
			} else {
				newTransactions = await budgetService.getTransactions(this.filterBudget, options);
			}

			if (this.filterType !== 'all') {
				const isExpense = this.filterType === 'expense';
				newTransactions = newTransactions.filter(t =>
					isExpense ? t.amount < 0 : t.amount > 0
				);
			}

			if (this.currentPage > 1) {
				this.transactions = [...this.transactions, ...newTransactions];
			} else {
				this.transactions = newTransactions;
			}

			this.hasMoreTransactions = newTransactions.length >= this.perPage;
		},

		getBudgetName(budgetId) {
			const budget = this.budgets.find(b => b.id === budgetId);
			return budget ? budget.name : 'Budget inconnu';
		},

		async calculateStats() {
			this.totalBudgetAmount = this.budgets.reduce((total, budget) =>
				total + budget.current_amount, 0
			);

			this.totalExpenses = 0;
			this.totalIncome = 0;

			const transactionPromises = this.budgets.map(async (budget) => {
				try {
					const allTransactions = await budgetService.getTransactions(budget.id);

					allTransactions.forEach(transaction => {
						if (transaction.amount < 0) {
							this.totalExpenses += Math.abs(transaction.amount);
						} else {
							this.totalIncome += transaction.amount;
						}
					});
				} catch (error) {
					console.error(`Erreur lors du chargement des transactions pour le budget ${budget.id}:`, error);
				}
			});

			await Promise.all(transactionPromises);

			this.netBalance = this.totalIncome - this.totalExpenses;
		},

		async prepareChartData() {
			this.loadingCharts = true;
			try {
				const categoryExpenses = {};
				const categoryIncome = {};
				const timeSeriesData = {};

				for (const budget of this.budgets) {
					const transactions = await budgetService.getTransactions(budget.id);

					transactions.forEach(transaction => {
						const category = transaction.category || 'Non catégorisé';

						if (transaction.amount < 0) {
							if (!categoryExpenses[category]) {
								categoryExpenses[category] = 0;
							}
							categoryExpenses[category] += Math.abs(transaction.amount);
						} else {
							if (!categoryIncome[category]) {
								categoryIncome[category] = 0;
							}
							categoryIncome[category] += transaction.amount;
						}

						const date = transaction.transaction_date.split('T')[0];
						if (!timeSeriesData[date]) {
							timeSeriesData[date] = { expenses: 0, income: 0 };
						}

						if (transaction.amount < 0) {
							timeSeriesData[date].expenses += Math.abs(transaction.amount);
						} else {
							timeSeriesData[date].income += transaction.amount;
						}
					});
				}

				this.categoryData.expenses.labels = Object.keys(categoryExpenses);
				this.categoryData.expenses.data = Object.values(categoryExpenses);
				this.categoryData.income.labels = Object.keys(categoryIncome);
				this.categoryData.income.data = Object.values(categoryIncome);

				this.hasCategoryData = this.categoryData.expenses.data.length > 0 ||
					this.categoryData.income.data.length > 0;

				await this.updateTimeChartData(timeSeriesData);

				this.loadingCharts = false;
			} catch (error) {
				console.error('Erreur lors de la préparation des données des graphiques:', error);
				this.loadingCharts = false;
			}
		},

		async updateTimeChartData(timeSeriesData) {
			const days = parseInt(this.selectedPeriod);
			const cutoffDate = new Date();
			cutoffDate.setDate(cutoffDate.getDate() - days);

			const filteredDates = Object.keys(timeSeriesData)
				.filter(date => new Date(date) >= cutoffDate)
				.sort((a, b) => new Date(a) - new Date(b));

			this.timeData.labels = filteredDates.map(date => this.formatShortDate(date));
			this.timeData.expenses = filteredDates.map(date => timeSeriesData[date].expenses);
			this.timeData.income = filteredDates.map(date => timeSeriesData[date].income);

			this.hasTimeData = filteredDates.length > 0;
		},

		renderCharts() {
			if (this.categoryChart) {
				this.categoryChart.destroy();
			}
			if (this.timeChart) {
				this.timeChart.destroy();
			}

			if (this.hasCategoryData) {
				this.updateCategoryChart();
			}

			if (this.hasTimeData) {
				this.updateTimeChart();
			}
		},

		switchChartTab(tab) {
			this.activeChartTab = tab;
			this.$nextTick(() => {
				this.updateCategoryChart();
			});
		},

		updateCategoryChart() {
			const categoryCtx = this.$refs.categoryChart?.getContext('2d');
			if (!categoryCtx) return;

			const activeData = this.activeChartTab === 'expenses'
				? this.categoryData.expenses
				: this.categoryData.income;

			if (this.categoryChart) {
				this.categoryChart.destroy();
			}

			if (activeData.labels.length === 0) {
				this.hasCategoryData = false;
				return;
			}

			this.categoryChart = new Chart(categoryCtx, {
				type: 'doughnut',
				data: {
					labels: activeData.labels,
					datasets: [{
						data: activeData.data,
						backgroundColor: [
							'#4F46E5', '#7C3AED', '#EC4899', '#EF4444', '#F59E0B',
							'#10B981', '#3B82F6', '#8B5CF6', '#F97316', '#06B6D4'
						]
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: {
							position: 'right',
							labels: {
								boxWidth: 15,
								padding: 15
							}
						},
						tooltip: {
							callbacks: {
								label: (context) => {
									const label = context.label || '';
									const value = context.raw || 0;
									return `${label}: ${this.formatCurrency(value)}`;
								}
							}
						}
					}
				}
			});

			this.hasCategoryData = true;
		},

		updateTimeChart() {
			const timeCtx = this.$refs.timeChart?.getContext('2d');
			if (!timeCtx) {
				this.loadingCharts = false;
				return;
			}

			if (this.timeChart) {
				this.timeChart.destroy();
			}

			if (this.timeData.labels.length === 0) {
				this.hasTimeData = false;
				return;
			}

			this.timeChart = new Chart(timeCtx, {
				type: 'line',
				data: {
					labels: this.timeData.labels,
					datasets: [
						{
							label: 'Dépenses',
							data: this.timeData.expenses,
							borderColor: '#EF4444',
							backgroundColor: 'rgba(239, 68, 68, 0.1)',
							borderWidth: 2,
							fill: true,
							tension: 0.2
						},
						{
							label: 'Revenus',
							data: this.timeData.income,
							borderColor: '#10B981',
							backgroundColor: 'rgba(16, 185, 129, 0.1)',
							borderWidth: 2,
							fill: true,
							tension: 0.2
						}
					]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					scales: {
						x: {
							grid: {
								display: false
							}
						},
						y: {
							beginAtZero: true,
							ticks: {
								callback: (value) => this.formatCurrency(value, false)
							}
						}
					},
					plugins: {
						tooltip: {
							callbacks: {
								label: (context) => {
									const label = context.dataset.label || '';
									const value = context.raw || 0;
									return `${label}: ${this.formatCurrency(value)}`;
								}
							}
						}
					}
				}
			});

			this.hasTimeData = true;
		},

		formatCurrency(amount, showSymbol = true) {
			const currency = this.budgets.length > 0 ? this.budgets[0].currency : 'MGA';

			const formatter = new Intl.NumberFormat('fr-FR', {
				style: showSymbol ? 'currency' : 'decimal',
				currency: currency,
				minimumFractionDigits: 0,
				maximumFractionDigits: 0
			});

			return formatter.format(amount);
		},

		formatDate(dateString) {
			const date = new Date(dateString);
			const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
			return date.toLocaleDateString('fr-FR', options);
		},

		formatShortDate(dateString) {
			const date = new Date(dateString);
			const options = { day: '2-digit', month: 'short' };
			return date.toLocaleDateString('fr-FR', options);
		}
	}
};
</script>

<style scoped>
.charts-transactions-container {
	display: flex;
	flex-direction: column;
	gap: 2rem;
	padding: 1rem;
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 1.5rem;
}

.section-header h2 {
	font-size: 1.5rem;
	font-weight: 600;
	color: #1F2937;
	margin: 0;
}

.stats-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
	gap: 1rem;
	margin-bottom: 2rem;
}

.stat-card {
	background-color: white;
	border-radius: 0.5rem;
	padding: 1.25rem;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	display: flex;
	flex-direction: column;
}

.stat-title {
	font-size: 0.875rem;
	color: #6B7280;
	margin-bottom: 0.5rem;
}

.stat-value {
	font-size: 1.5rem;
	font-weight: 600;
	color: #1F2937;
}

.stat-value.positive {
	color: #10B981;
}

.stat-value.negative {
	color: #EF4444;
}

.stat-value.expense-value {
	color: #EF4444;
}

.stat-value.income-value {
	color: #10B981;
}

.chart-container {
	background-color: white;
	border-radius: 0.5rem;
	padding: 1.25rem;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	margin-bottom: 2rem;
}

.chart-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 1.25rem;
}

.chart-header h3 {
	font-size: 1.125rem;
	font-weight: 600;
	color: #1F2937;
	margin: 0;
}

.chart-tabs {
	display: flex;
	gap: 0.5rem;
}

.chart-tabs button {
	background: none;
	border: 1px solid #E5E7EB;
	border-radius: 0.25rem;
	padding: 0.5rem 1rem;
	font-size: 0.875rem;
	cursor: pointer;
	color: #6B7280;
	transition: all 0.2s ease;
}

.chart-tabs button.active {
	background-color: #4F46E5;
	color: white;
	border-color: #4F46E5;
}

.period-selector select {
	background-color: white;
	border: 1px solid #E5E7EB;
	border-radius: 0.25rem;
	padding: 0.5rem;
	font-size: 0.875rem;
	min-width: 150px;
	outline: none;
}

.chart-wrapper {
	height: 300px;
	position: relative;
}

.transaction-filters {
	display: flex;
	gap: 0.75rem;
}

.transaction-filters select {
	background-color: white;
	border: 1px solid #E5E7EB;
	border-radius: 0.25rem;
	padding: 0.5rem;
	font-size: 0.875rem;
	min-width: 150px;
	outline: none;
}

.transactions-list {
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
}

.transaction-date-group {
	margin-bottom: 1.5rem;
}

.transaction-date {
	font-size: 0.875rem;
	font-weight: 600;
	color: #4B5563;
	margin-bottom: 0.75rem;
	border-bottom: 1px solid #E5E7EB;
	padding-bottom: 0.5rem;
}

.transaction-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.75rem;
	background-color: white;
	border-radius: 0.375rem;
	margin-bottom: 0.5rem;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
	transition: transform 0.2s ease;
}

.transaction-item:hover {
	transform: translateY(-2px);
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.transaction-details {
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
}

.transaction-category {
	font-size: 0.875rem;
	font-weight: 600;
	color: #1F2937;
}

.transaction-description {
	font-size: 0.875rem;
	color: #6B7280;
}

.transaction-budget {
	font-size: 0.75rem;
	color: #9CA3AF;
}

.transaction-amount {
	font-weight: 600;
	font-size: 1rem;
}

.transaction-item.expense .transaction-amount {
	color: #EF4444;
}

.transaction-item.income .transaction-amount {
	color: #10B981;
}

.load-more {
	display: flex;
	justify-content: center;
	margin-top: 1.5rem;
}

.load-more button {
	background-color: #F3F4F6;
	border: 1px solid #E5E7EB;
	border-radius: 0.375rem;
	padding: 0.5rem 1.5rem;
	font-size: 0.875rem;
	color: #374151;
	cursor: pointer;
	transition: all 0.2s ease;
}

.load-more button:hover {
	background-color: #E5E7EB;
}

.load-more button:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.loading-indicator,
.no-data,
.no-transactions {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 2rem;
	color: #6B7280;
	font-size: 0.875rem;
	height: 200px;
}

.spinner {
	width: 2rem;
	height: 2rem;
	border: 3px solid #E5E7EB;
	border-top-color: #4F46E5;
	border-radius: 50%;
	animation: spin 1s linear infinite;
	margin-bottom: 1rem;
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}

@media (max-width: 768px) {
	.stats-grid {
		grid-template-columns: repeat(2, 1fr);
	}

	.chart-header {
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}

	.section-header {
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
	}

	.transaction-filters {
		flex-direction: column;
		width: 100%;
	}

	.transaction-filters select {
		width: 100%;
	}
}

@media (max-width: 640px) {
	.stats-grid {
		grid-template-columns: 1fr;
	}

	.chart-wrapper {
		height: 250px;
	}
}
</style>
