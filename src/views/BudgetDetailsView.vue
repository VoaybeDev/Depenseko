<template>
	<div class="budget-detail-container">
		<!-- En-tête avec bouton retour -->
		<div class="header-section">
			<router-link to="/dashboard" class="back-button">
				<ArrowLeftIcon class="h-6 w-6 text-blue-600" />
				<span>Tableau de bord</span>
			</router-link>
		</div>

		<!-- Carte du Budget -->
		<div v-if="budget && budget.currency" class="budget-card">
			<div class="budget-card-header">
				<div class="budget-title-wrapper">
					<WalletIcon class="budget-icon" />
					<h1 class="budget-title">{{ budget.name }}</h1>
				</div>
				<div class="budget-actions">
					<button @click="openEditBudgetModal" class="action-btn edit-btn">
						<PencilSquareIcon class="h-5 w-5" />
					</button>
					<button @click="confirmDeleteBudget" class="action-btn delete-btn">
						<TrashIcon class="h-5 w-5" />
					</button>
				</div>
			</div>

			<div class="budget-amounts-cards">
				<div class="amount-card initial-amount">
					<BanknotesIcon class="h-5 w-5" />
					<div class="amount-info">
						<span class="amount-label">Budget Initial</span>
						<span class="amount-value">{{ formatCurrency(budget.initial_amount, budget.currency) }}</span>
					</div>
				</div>
				<div class="amount-card current-amount">
					<CurrencyDollarIcon class="h-5 w-5" />
					<div class="amount-info">
						<span class="amount-label">Solde Actuel</span>
						<span class="amount-value" :class="{ 'text-red-500': budget.current_amount < 0 }">
							{{ formatCurrency(budget.current_amount, budget.currency) }}
						</span>
					</div>
				</div>
			</div>

			<!-- Barre de progression -->
			<div class="progress-container">
				<div class="progress-bar"
					:style="{ width: getBudgetPercentage() + '%', backgroundColor: getBudgetColor() }"></div>
			</div>
			<div class="progress-labels">
				<span class="progress-text">{{ getBudgetPercentage() }}% utilisé</span>
				<span class="remaining-text">
					<FontAwesomeIcon :icon="['fas', 'calendar-day']" />
				</span>
			</div>
		</div>
		<!-- Tabs pour Dépenses/Gains -->
		<div class="transaction-tabs">
			<button :class="['tab-btn', activeTab === 'expense' ? 'active expense-tab' : '']"
				@click="activeTab = 'expense'">
				<ArrowDownCircleIcon class="h-5 w-5" />
				<span>Dépense</span>
			</button>
			<button :class="['tab-btn', activeTab === 'income' ? 'active income-tab' : '']"
				@click="activeTab = 'income'">
				<ArrowUpCircleIcon class="h-5 w-5" />
				<span>Gain</span>
			</button>
		</div>

		<!-- Formulaire de Transaction (Dépense ou Gain) -->
		<div :class="['transaction-form-card', activeTab === 'expense' ? 'expense-form' : 'income-form']">
			<h2 class="form-title">
				<i :class="activeTab === 'expense' ? 'fa-solid fa-minus-circle' : 'fa-solid fa-plus-circle'"></i>
				{{ activeTab === 'expense' ? 'Nouvelle Dépense' : 'Nouveau Gain' }}
			</h2>

			<form @submit.prevent="addTransaction">
				<!-- Montant -->
				<div class="form-field amount-field">
					<div class="input-icon-wrapper">
						<BanknotesIcon class="input-icon h-5 w-5" />
						<input v-model.number="newTransaction.amount" type="number"
							:placeholder="activeTab === 'expense' ? 'Montant de la dépense' : 'Montant du gain'"
							class="amount-input" step="0.01" required>
						<span class="currency-label">{{ budget.currency }}</span>
					</div>
				</div>

				<!-- Catégories Rapides -->
				<div class="quick-categories">
					<div v-for="category in activeTab === 'expense' ? expenseCategories : incomeCategories"
						:key="category.name" @click="selectQuickCategory(category)"
						:class="['category-bubble', { 'selected': newTransaction.category === category.name }]">
						<component :is="category.icon" class="h-5 w-5" />
						<span>{{ category.name }}</span>
					</div>
				</div>

				<!-- Description, Catégorie et Date -->
				<div class="form-field">
					<div class="input-icon-wrapper">
						<TagIcon class="input-icon h-5 w-5" />
						<input v-model="newTransaction.description" type="text" placeholder="Description (optionnel)"
							class="description-input">
					</div>
				</div>

				<div class="form-field">
					<div class="input-icon-wrapper">
						<FolderIcon class="input-icon h-5 w-5" />
						<input v-model="newTransaction.category" type="text" placeholder="Catégorie personnalisée"
							class="category-input">
					</div>
				</div>

				<div class="form-field">
					<div class="input-icon-wrapper">
						<CalendarDaysIcon class="input-icon h-5 w-5" />
						<input v-model="newTransaction.transaction_date" type="date" class="date-input">
					</div>
				</div>

				<!-- Bouton d'ajout -->
				<button type="submit"
					:class="['add-transaction-btn', activeTab === 'expense' ? 'expense-btn' : 'income-btn']">
					<i class="fa-solid fa-check-circle"></i>
					<span>{{ activeTab === 'expense' ? 'Ajouter la dépense' : 'Ajouter le gain' }}</span>
				</button>
			</form>
		</div>

		<!-- Historique des Transactions -->
		<div class="transactions-history">
			<div class="history-header">
				<div class="history-title">
					<h2>Historique des transactions</h2>
				</div>
				<div class="history-filter">
					<select v-model="filterType" class="filter-select">
						<option value="all">Toutes</option>
						<option value="expenses">Dépenses</option>
						<option value="incomes">Gains</option>
					</select>
				</div>
			</div>

			<div class="empty-history" v-if="filteredTransactions.length === 0">
				<ClockIcon class="h-12 w-12" />
				<p>Aucune transaction à afficher</p>
			</div>

			<div class="transactions-list" v-else>
				<div v-for="transaction in filteredTransactions" :key="transaction.id"
					:class="['transaction-item', transaction.amount < 0 ? 'expense-item' : 'income-item']">
					<div class="transaction-icon-container">
						<component :is="getCategoryIcon(transaction.category, transaction.amount < 0)"
							class="h-6 w-6 text-gray-600" />
					</div>

					<div class="transaction-details">
						<div class="transaction-main">
							<span class="transaction-title">{{ transaction.description || transaction.category }}</span>
							<span :class="['transaction-amount', transaction.amount < 0 ? 'negative' : 'positive']">
								{{ formatCurrency(transaction.amount, budget.currency) }}
							</span>
						</div>
						<div class="transaction-meta">
							<span class="transaction-category">{{ transaction.category }}</span>
							<span class="transaction-date">{{ formatDate(transaction.transaction_date) }}</span>
						</div>
					</div>

					<div class="transaction-actions flex gap-2">
						<button @click="editTransaction(transaction)"
							class="rounded-full p-2 bg-blue-100 hover:bg-blue-200">
							<PencilIcon class="h-4 w-4 text-blue-600" />
						</button>
						<button @click="deleteTransaction(transaction.id)"
							class="rounded-full p-2 bg-red-100 hover:bg-red-200">
							<XCircleIcon class="h-4 w-4 text-red-600" />
						</button>
					</div>

				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router';
import Swal from 'sweetalert2';
import budgetService from '../services/BudgetService';
import databaseService from '../services/DatabaseService';

import {
	ArrowLeftIcon,
	WalletIcon,
	PencilSquareIcon,
	TrashIcon,
	BanknotesIcon,
	CurrencyDollarIcon,
	CalendarDaysIcon,
	ArrowDownCircleIcon,
	ArrowUpCircleIcon,
	TagIcon,
	FolderIcon,
	CheckCircleIcon,
	ClockIcon,
	PencilIcon,
	XCircleIcon,
	ShoppingCartIcon,
	HomeModernIcon,
	TruckIcon,
	HeartIcon,
	GiftIcon,
	HandRaisedIcon,
	EllipsisHorizontalIcon,
	ShoppingBagIcon,
	BuildingStorefrontIcon,
	FilmIcon,
	UsersIcon,
	UserGroupIcon
} from '@heroicons/vue/24/outline';

const route = useRoute();
const router = useRouter();
const budgetId = route.params.id;

const budget = ref({});
const transactions = ref([]);
const activeTab = ref('expense');
const filterType = ref('all');
const editMode = ref(false);
const editTransactionId = ref(null);

const resetTransaction = () => ({
	amount: null,
	description: '',
	category: '',
	transaction_date: new Date().toISOString().split('T')[0]
});

const newTransaction = ref(resetTransaction());

const expenseCategories = [
	{ name: 'Courses', icon: ShoppingCartIcon },
	{ name: 'Resto', icon: UsersIcon },
	{ name: 'Transport', icon: TruckIcon },
	{ name: 'Logement', icon: HomeModernIcon },
	{ name: 'Loisirs', icon: FilmIcon, },
	{ name: 'Santé', icon: HeartIcon },
	{ name: 'Shopping', icon: ShoppingBagIcon },
	{ name: 'Autre', icon: EllipsisHorizontalIcon }
];

const incomeCategories = [
	{ name: 'Salaire', icon: CurrencyDollarIcon },
	{ name: 'Cadeau', icon: GiftIcon },
	{ name: 'Vente', icon: BuildingStorefrontIcon },
	{ name: 'Prêt', icon: UserGroupIcon },
	{ name: 'Aide', icon: HandRaisedIcon },
	{ name: 'Autre', icon: EllipsisHorizontalIcon }
];

const filteredTransactions = computed(() => {
	if (filterType.value === 'all') {
		return transactions.value;
	} else if (filterType.value === 'expenses') {
		return transactions.value.filter(t => t.amount < 0);
	} else {
		return transactions.value.filter(t => t.amount > 0);
	}
});

const getBudgetPercentage = () => {
	if (!budget.value || !budget.value.initial_amount) return 0;
	const used = budget.value.initial_amount - budget.value.current_amount;
	const percentage = (used / budget.value.initial_amount) * 100;
	return Math.min(Math.max(0, Math.round(percentage)), 100);
};

const getBudgetColor = () => {
	const percentage = getBudgetPercentage();
	if (percentage < 50) return '#4CAF50';
	if (percentage < 80) return '#FFC107';
	return '#F44336';
};

const selectQuickCategory = (category) => {
	newTransaction.value.category = category.name;
};

const formatCurrency = (amount, currency) => {
	const validCurrency = currency || 'MGA';
	return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: validCurrency }).format(amount);
};

const formatDate = (dateString) => {
	return new Date(dateString).toLocaleDateString('fr-FR', {
		day: '2-digit', month: '2-digit', year: 'numeric'
	});
};

const getCategoryIcon = (categoryName, isExpense = true) => {
	const categories = isExpense ? expenseCategories : incomeCategories;
	const category = categories.find(c => c.name === categoryName);
	return category ? category.icon : (isExpense ? ReceiptIcon : CurrencyDollarIcon);
};

const loadBudgetData = async () => {
	try {
		await databaseService.init();
		budget.value = await budgetService.getBudgetById(budgetId);
		transactions.value = await budgetService.getTransactions(budgetId, { sortOrder: 'desc' });
	} catch (e) {
		Swal.fire({
			title: 'Erreur',
			text: `Impossible de charger les données du budget : ${e.message || 'erreur inconnue'}`,
			icon: 'error',
			confirmButtonText: 'OK'
		});
		console.error(e);
	}
};

watch(
	() => route.params.id,
	() => {
		loadBudgetData();
	}
);

const addTransaction = async () => {
	if (!newTransaction.value.amount) {
		Swal.fire({
			title: 'Erreur',
			text: 'Le montant est obligatoire',
			icon: 'error',
			confirmButtonText: 'OK'
		});
		return;
	}
	const rawAmount = parseFloat(newTransaction.value.amount);

	if (activeTab.value === 'expense' && rawAmount > budget.value.current_amount) {
		return Swal.fire({
			title: 'Erreur',
			text: `La dépense (${formatCurrency(-rawAmount, budget.value.currency)}) dépasse le solde actuel (${formatCurrency(budget.value.current_amount, budget.value.currency)})`,
			icon: 'error',
			confirmButtonText: 'OK'
		});
	}

	const amount = activeTab.value === 'expense'
		? -Math.abs(rawAmount)
		: Math.abs(rawAmount);
	try {
		const amount = activeTab.value === 'expense'
			? -Math.abs(parseFloat(newTransaction.value.amount))
			: Math.abs(parseFloat(newTransaction.value.amount));

		if (editMode.value && editTransactionId.value) {
			await budgetService.updateTransaction(
				editTransactionId.value,
				{
					amount: amount,
					description: newTransaction.value.description,
					category: newTransaction.value.category || (activeTab.value === 'expense' ? 'Autre dépense' : 'Autre gain'),
					transaction_date: newTransaction.value.transaction_date
				}

			);
			editMode.value = false;
			editTransactionId.value = null;
		} else {
			await budgetService.addTransaction(
				budgetId,
				amount,
				newTransaction.value.description,
				newTransaction.value.category || (activeTab.value === 'expense' ? 'Autre dépense' : 'Autre gain'),
				newTransaction.value.transaction_date
			);
		}
		await loadBudgetData()
		newTransaction.value = resetTransaction();

		Swal.fire({
			title: 'Succès!',
			text: activeTab.value === 'expense'
				? 'Dépense ajoutée avec succès'
				: 'Gain ajouté avec succès',
			icon: 'success',
			confirmButtonText: 'OK',
			background: '#FFFFFF',
			iconColor: activeTab.value === 'expense' ? '#F44336' : '#4CAF50'
		});

	} catch (e) {
		Swal.fire({
			title: 'Erreur',
			text: e.message,
			icon: 'error',
			confirmButtonText: 'OK'
		});
	}
};

const editTransaction = (transaction) => {
	activeTab.value = transaction.amount < 0 ? 'expense' : 'income';

	newTransaction.value = {
		amount: Math.abs(transaction.amount),
		description: transaction.description || `${transaction.id}`,
		category: transaction.category || '',
		transaction_date: transaction.transaction_date || new Date().toISOString().split('T')[0]
	};

	editMode.value = true;
	editTransactionId.value = transaction.id;

	document.querySelector('.transaction-form-card').scrollIntoView({ behavior: 'smooth' });
};

const deleteTransaction = async (transactionId) => {
	try {
		const result = await Swal.fire({
			title: 'Confirmation',
			text: `Êtes-vous sûr de vouloir supprimer cette transaction ? ${transactionId}`,
			icon: 'warning',
			showCancelButton: true,
			confirmButtonText: 'Oui, supprimer',
			cancelButtonText: 'Annuler',
			background: '#FFFFFF',
			iconColor: '#F44336'
		});

		if (result.isConfirmed) {
			await budgetService.deleteTransaction(transactionId);
			loadBudgetData();

			Swal.fire({
				title: 'Succès',
				text: 'Transaction supprimée avec succès',
				icon: 'success',
				confirmButtonText: 'OK'
			});
		}
	} catch (e) {
		Swal.fire({
			title: 'Erreur',
			text: `Impossible de supprimer la transaction : ${e.message || 'erreur inconnue'}`,
			icon: 'error',
			confirmButtonText: 'OK'
		});
		console.error(e);
	}
};

const openEditBudgetModal = async () => {
	try {
		const { value: formValues } = await Swal.fire({
			title: 'Modifier le budget',
			html: `
				<input id="swal-input1" class="swal2-input sm:w-50" placeholder="Nom du budget" value="${budget.value.name}">
				<input id="swal-input2" class="swal2-input" type="number" step="0.01" placeholder="Montant initial" value="${budget.value.initial_amount}">
				<select id="swal-input3" class="swal2-select">
				${['MGA', 'EUR', 'USD', 'CAD', 'GBP'].map(curr =>
				`<option value="${curr}" ${budget.value.currency === curr ? 'selected' : ''}>${curr}</option>`
			).join('')}
				</select>
			`,
			width: '90%',
			maxWidth: '400px',
			padding: '1.5rem',
			focusConfirm: false,
			showCancelButton: true,
			confirmButtonText: 'Modifier',
			cancelButtonText: 'Annuler',
			preConfirm: () => {
				return {
					name: document.getElementById('swal-input1').value,
					initial_amount: parseFloat(document.getElementById('swal-input2').value),
					currency: document.getElementById('swal-input3').value
				};
			}
		});

		if (formValues) {
			await budgetService.updateBudget(budgetId, {
				name: formValues.name,
				initial_amount: formValues.initial_amount,
				currency: formValues.currency
			});

			await new Promise(res => setTimeout(res, 200));
			await loadBudgetData();

			loadBudgetData();

			Swal.fire({
				title: 'Succès',
				text: 'Budget modifié avec succès',
				icon: 'success',
				confirmButtonText: 'OK'
			});
		}
	} catch (e) {
		Swal.fire({
			title: 'Erreur',
			text: 'Impossible de modifier le budget',
			icon: 'error',
			confirmButtonText: 'OK'
		});
		console.error(e);
	}
};

const confirmDeleteBudget = async () => {
	try {
		const result = await Swal.fire({
			title: 'Attention',
			text: 'Êtes-vous sûr de vouloir supprimer ce budget et toutes ses transactions ? Cette action est irréversible.',
			icon: 'warning',
			showCancelButton: true,
			confirmButtonText: 'Oui, supprimer',
			cancelButtonText: 'Annuler',
			background: '#FFFFFF',
			iconColor: '#F44336'
		});

		if (result.isConfirmed) {
			await budgetService.deleteBudget(budgetId);

			Swal.fire({
				title: 'Succès',
				text: 'Budget supprimé avec succès',
				icon: 'success',
				confirmButtonText: 'OK',
				background: '#FFFFFF',
				iconColor: '#4CAF50'
			});

			router.push('/dashboard');
		}
	} catch (e) {
		Swal.fire({
			title: 'Erreur',
			text: 'Impossible de supprimer le budget',
			icon: 'error',
			confirmButtonText: 'OK'
		});
		console.error(e);
	}
};

onMounted(loadBudgetData);
onBeforeRouteUpdate((to, from, next) => {
	if (to.params.id !== from.params.id) {
		loadBudgetData();
	}
	next();
});
</script>

<style scoped>
.budget-detail-container {
	@apply max-w-4xl mx-auto p-4 bg-gray-50 rounded-xl;
	font-family: 'Nunito', sans-serif;
}

.header-section {
	@apply mb-6;
}

.back-button {
	@apply flex items-center gap-2 text-blue-600 font-semibold py-2 px-3 rounded-full bg-blue-50 hover:bg-blue-100 transition-colors;
	width: fit-content;
}

.budget-card {
	@apply bg-white rounded-2xl p-5 mb-6 shadow-md border border-gray-100;
}

.budget-card-header {
	@apply flex justify-between items-center mb-4;
}

.budget-title-wrapper {
	@apply flex items-center gap-3;
}

.budget-icon {
	@apply text-blue-500 text-2xl;
}

.budget-title {
	@apply text-2xl font-bold text-gray-800;
}

.budget-actions {
	@apply flex gap-2;
}

.action-btn {
	@apply w-10 h-10 rounded-full flex items-center justify-center transition-colors;
}

.edit-btn {
	@apply bg-amber-50 text-amber-500 hover:bg-amber-100;
}

.delete-btn {
	@apply bg-red-50 text-red-500 hover:bg-red-100;
}

.budget-amounts-cards {
	@apply grid grid-cols-2 gap-4 mb-4;
}

.amount-card {
	@apply flex items-center gap-3 p-4 rounded-xl;
}

.initial-amount {
	@apply bg-blue-50;
}

.current-amount {
	@apply bg-green-50;
}

.card-icon {
	@apply text-2xl;
}

.initial-amount .card-icon {
	@apply text-blue-500;
}

.current-amount .card-icon {
	@apply text-green-500;
}

.amount-info {
	@apply flex flex-col;
}

.amount-label {
	@apply text-sm text-gray-600;
}

.amount-value {
	@apply text-lg font-bold;
}

.initial-amount .amount-value {
	@apply text-blue-700;
}

.current-amount .amount-value {
	@apply text-green-700;
}

.progress-container {
	@apply h-3 bg-gray-200 rounded-full overflow-hidden mb-2;
}

.progress-bar {
	@apply h-full transition-all duration-500;
}

.progress-labels {
	@apply flex justify-between text-sm text-gray-600 mb-2;
}

.remaining-text {
	@apply flex items-center gap-1;
}

.transaction-tabs {
	@apply flex mb-4 overflow-hidden rounded-xl bg-white;
	border: 1px solid #e0e0e0;
}

.tab-btn {
	@apply flex-1 py-3 px-4 flex items-center justify-center gap-2 font-medium transition-colors;
}

.tab-btn.active {
	@apply text-white;
}

.tab-btn.expense-tab.active {
	@apply bg-red-500;
}

.tab-btn.income-tab.active {
	@apply bg-green-500;
}

.tab-btn:not(.active) {
	@apply text-gray-600 hover:bg-gray-50;
}

.transaction-form-card {
	@apply bg-white p-5 rounded-2xl shadow-md mb-6 border;
}

.expense-form {
	@apply border-red-200;
}

.income-form {
	@apply border-green-200;
}

.form-title {
	@apply flex items-center gap-2 text-xl font-bold mb-4;
}

.expense-form .form-title {
	@apply text-red-500;
}

.income-form .form-title {
	@apply text-green-500;
}

.form-field {
	@apply mb-4;
}

.input-icon-wrapper {
	@apply relative;
}

.input-icon {
	@apply absolute left-3 top-1/2 -translate-y-1/2 text-gray-400;
}

.amount-input,
.description-input,
.category-input,
.date-input {
	@apply w-full pl-10 pr-16 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 transition-shadow;
}

.expense-form .amount-input:focus {
	@apply focus:ring-red-300;
}

.income-form .amount-input:focus {
	@apply focus:ring-green-300;
}

.currency-label {
	@apply absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium;
}

.quick-categories {
	@apply grid grid-cols-4 gap-2 mb-4;
}

.category-bubble {
	@apply flex flex-col items-center gap-1 p-3 rounded-xl border border-gray-200 cursor-pointer transition-all;
}

.expense-form .category-bubble:hover {
	@apply bg-red-50;
}

.income-form .category-bubble:hover {
	@apply bg-green-50;
}

.expense-form .category-bubble.selected {
	@apply bg-red-100 border-red-300;
}

.income-form .category-bubble.selected {
	@apply bg-green-100 border-green-300;
}

.add-transaction-btn {
	@apply w-full py-3 rounded-xl flex items-center justify-center gap-2 text-white font-semibold transition-colors;
}

.expense-btn {
	@apply bg-red-500 hover:bg-red-600;
}

.income-btn {
	@apply bg-green-500 hover:bg-green-600;
}

.transactions-history {
	@apply bg-white rounded-2xl p-5 shadow-md border border-gray-100;
}

.history-header {
	@apply flex justify-between items-center mb-4;
}

.history-title {
	@apply flex items-center gap-2;
}

.history-title h2 {
	@apply text-xl font-bold text-gray-800;
}

.history-title i {
	@apply text-gray-600;
}

.filter-select {
	@apply border border-gray-300 rounded-lg px-3 py-1 text-sm;
}

.empty-history {
	@apply flex flex-col items-center justify-center py-10 text-gray-400 gap-2;
}

.empty-history i {
	@apply text-3xl;
}

.transactions-list {
	@apply space-y-3 max-h-80 overflow-y-auto pr-1;
}

.transaction-item {
	@apply flex items-center gap-3 p-4 rounded-xl transition-all hover:shadow-md border;
}

.expense-item {
	@apply border-red-100 bg-red-50;
}

.income-item {
	@apply border-green-100 bg-green-50;
}

.transaction-icon-container {
	@apply w-10 h-10 rounded-full flex items-center justify-center text-white;
}

.expense-item .transaction-icon-container {
	@apply bg-red-400;
}

.income-item .transaction-icon-container {
	@apply bg-green-400;
}

.transaction-details {
	@apply flex-1;
}

.transaction-main {
	@apply flex justify-between items-center mb-1;
}

.transaction-title {
	@apply font-semibold;
}

.expense-item .transaction-title {
	@apply text-gray-800;
}

.income-item .transaction-title {
	@apply text-gray-800;
}
</style>
