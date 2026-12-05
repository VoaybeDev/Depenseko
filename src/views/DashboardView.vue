<template>
	<div class="dashboard-container space-y-6 bg-gray-50 min-h-screen">

		<DashboardHeader :userName="userName" @create-budget="openCreateBudgetModal" />

		<BudgetsGrid :budgets="budgets" @open-budget-details="openBudgetDetails"
			@create-budget="openCreateBudgetModal" />

		<ChartsAndTransactions :categoryChart="categoryChart" :recentTransactions="recentTransactions" />
	</div>
</template>

<script setup>
	import { ref, onMounted, onUnmounted } from 'vue';
	import { useRouter } from 'vue-router';
	import Swal from 'sweetalert2';
	import Chart from 'chart.js/auto';
	import budgetService from '../services/BudgetService';
	import authService from '../services/AuthService';
	import DashboardHeader from './dashboard/DashboardHeader.vue';
	import BudgetsGrid from './dashboard/BudgetsGrid.vue';
	import ChartsAndTransactions from './dashboard/ChartsAndTransactions.vue';

	const CURRENCIES = [
		{ code: 'MGA', name: 'Ariary Malgache' },
		{ code: 'EUR', name: 'Euro' },
		{ code: 'USD', name: 'Dollar américain' },
		{ code: 'GBP', name: 'Livre sterling' },
		{ code: 'CAD', name: 'Dollar canadien' }
	];

	const CHART_COLORS = [
		'#0088FE', '#00C49F', '#FFBB28',
		'#FF8042', '#8884D8', '#FF6384',
		'#36A2EB', '#FFCE56'
	];

	const categoryChart = ref(null);
	let chartInstance = null;
	const userName = ref('');
	const budgets = ref([]);
	const recentTransactions = ref([]);
	const categoryExpenses = ref([]);
	const router = useRouter();

	const formatCurrency = (amount, currency) => {
		return new Intl.NumberFormat('fr-FR', {
			style: 'currency',
			currency
		}).format(amount);
	};

	const formatDate = (dateString) => {
		return new Date(dateString).toLocaleDateString('fr-FR', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		});
	};

	const calculateBudgetPercentage = (budget) => {
		const percentage = (budget.initial_amount - budget.current_amount) / budget.initial_amount * 100;
		return Math.round(percentage);
	};

	const openCreateBudgetModal = async () => {
		const { value: formValues } = await Swal.fire({
			title: 'Créer un Nouveau Budget',
			html: `
			<div class="budget-modal-container">
			<div class="mb-4">
				<label for="budget-name" class="block text-sm font-medium text-gray-700 mb-2">Nom du Budget</label>
				<input
				id="budget-name"
				class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
				placeholder="Ex: Courses, Loisirs"
				required
				>
			</div>

			<div class="mb-4">
				<label for="budget-amount" class="block text-sm font-medium text-gray-700 mb-2">Montant Initial</label>
				<div class="relative">
				<span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">€</span>
				<input
					id="budget-amount"
					type="number"
					class="w-full pl-7 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
					placeholder="Entrez le montant"
					min="0"
					step="0.01"
					required
				>
				</div>
			</div>

			<div>
				<label for="budget-currency" class="block text-sm font-medium text-gray-700 mb-2">Devise</label>
				<select
				id="budget-currency"
				class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
				>
				${CURRENCIES.map(currency =>
				`<option value="${currency.code}">${currency.name} (${currency.code})</option>`
			).join('')}
				</select>
			</div>
			</div>
		`,
			focusConfirm: false,
			preConfirm: () => {
				const name = document.getElementById('budget-name').value.trim();
				const initialAmount = document.getElementById('budget-amount').value;
				const currency = document.getElementById('budget-currency').value;

				if (!name || !initialAmount) {
					Swal.showValidationMessage('Veuillez remplir tous les champs');
					return false;
				}

				return [name, parseFloat(initialAmount), currency];
			},
			customClass: {
				popup: 'rounded-2xl shadow-2xl max-w-md',
				title: 'text-2xl font-bold text-gray-800 mb-4',
				confirmButton: 'bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg',
				cancelButton: 'bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg mr-2'
			},
			showCancelButton: true,
			confirmButtonText: 'Créer',
			cancelButtonText: 'Annuler'
		});

		if (formValues) {
			try {
				const newBudget = await budgetService.createBudget(
					formValues[0],
					formValues[1],
					formValues[2]
				);
				budgets.value.push(newBudget);
				Swal.fire({
					icon: 'success',
					title: 'Budget créé!',
					text: 'Votre budget a été créé avec succès.',
					customClass: {
						popup: 'rounded-2xl',
						confirmButton: 'bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg'
					}
				});
			} catch (error) {
				Swal.fire({
					icon: 'error',
					title: 'Erreur',
					text: error.message,
					customClass: {
						popup: 'rounded-2xl',
						confirmButton: 'bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg'
					}
				});
			}
		}
	};

	const openBudgetDetails = (budget) => {
		router.push(`/budget/${budget.id}`);
	};

	const createCategoryChart = () => {
		if (categoryChart.value && categoryExpenses.value.length > 0) {
			if (chartInstance) {
				chartInstance.destroy();
			}
			chartInstance = new Chart(categoryChart.value, {
				type: 'pie',
				data: {
					labels: categoryExpenses.value.map(item => item.name),
					datasets: [{
						data: categoryExpenses.value.map(item => Math.abs(item.value)),
						backgroundColor: CHART_COLORS.slice(0, categoryExpenses.value.length)
					}]
				},
				options: {
					responsive: true,
					plugins: {
						legend: {
							position: 'top',
						},
						title: {
							display: false
						}
					}
				}
			});
		}
	};

	onMounted(async () => {
		try {
			const currentUser = authService.getCurrentUser();
			userName.value = currentUser ? currentUser.username : 'Utilisateur';

			budgets.value = await budgetService.getBudgets();

			if (budgets.value.length > 0) {
				recentTransactions.value = await budgetService.getTransactions(
					budgets.value[0].id,
					{ limit: 5, sortOrder: 'desc' }
				);

				const categorySummary = {};
				recentTransactions.value.forEach(transaction => {
					if (transaction.amount < 0) {
						categorySummary[transaction.category] =
							(categorySummary[transaction.category] || 0) + Math.abs(transaction.amount);
					}
				});

				categoryExpenses.value = Object.entries(categorySummary).map(([name, value]) => ({
					name,
					value
				}));

				createCategoryChart();
			} else {
				Swal.fire('Information', 'Aucun budget n\'a été créé', 'info');
			}
		} catch (error) {
			Swal.fire('Erreur', 'Impossible de charger les données : ' + error.message, 'error');
			console.error(error);
		}
	});

	onUnmounted(() => {
		if (chartInstance) {
			chartInstance.destroy();
		}
	});
</script>

<style scoped>
	.dashboard-container {
		@apply text-gray-900;
	}

	.budget-modal-container {
		@apply space-y-4 text-left;
	}

	.budget-modal-container input,
	.budget-modal-container select {
		@apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500;
	}

	.budget-modal-container label {
		@apply block text-sm font-medium text-gray-700 mb-2;
	}

	@media (max-width: 640px) {
		.dashboard-container {
			@apply px-2;
		}
	}
</style>
