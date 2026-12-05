<template>
	<div class="budgets-grid-container">
		<!-- Search & Filter Bar -->
		<div class="search-filter-container mb-4 bg-white p-4 rounded-lg shadow">
			<div class="flex flex-col sm:flex-row gap-3">
				<div class="relative flex-grow">
					<input v-model="searchQuery" type="text" placeholder="Rechercher un budget..."
						class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
					<span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
							stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
						</svg>
					</span>
				</div>
				<div class="flex-shrink-0">
					<select v-model="sortOption"
						class="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
						<option value="name">Nom</option>
						<option value="amount-desc">Montant (élevé à faible)</option>
						<option value="amount-asc">Montant (faible à élevé)</option>
						<option value="remaining-desc">Reste (élevé à faible)</option>
						<option value="remaining-asc">Reste (faible à élevé)</option>
					</select>
				</div>
			</div>
		</div>

		<!-- Empty State -->
		<div v-if="filteredBudgets.length === 0" class="empty-state bg-white p-8 rounded-lg shadow text-center">
			<div class="empty-state-icon mb-4">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-gray-400" fill="none"
					viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1"
						d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
				</svg>
			</div>
			<h3 class="text-lg font-medium text-gray-900">Aucun budget trouvé</h3>
			<p class="mt-2 text-gray-600" v-if="searchQuery">
				Aucun résultat pour "{{ searchQuery }}". Essayez une autre recherche.
			</p>
			<p class="mt-2 text-gray-600" v-else>
				Vous n'avez pas encore créé de budget.
			</p>
			<button @click="handleCreateBudget"
				class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
				Créer un budget
			</button>
		</div>

		<!-- Budgets Grid -->
		<div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
			<div v-for="budget in filteredBudgets" :key="budget.id" @click="emit('open-budget-details', budget)"
				class="budget-card bg-white rounded-lg shadow overflow-hidden cursor-pointer transition-transform transform hover:scale-105 hover:shadow-lg">
				<div class="p-5">
					<h3 class="text-lg font-semibold text-gray-900 mb-1">{{ budget.name }}</h3>

					<!-- Budget Amount Info -->
					<div class="flex justify-between items-baseline mb-3">
						<div class="text-gray-600 text-sm">
							Budget initial:
							<span class="font-medium">{{ formatCurrency(budget.initial_amount, budget.currency)
								}}</span>
						</div>
						<div :class="['font-medium text-sm', getRemainingClass(budget)]">
							{{ formatRemainingText(budget) }}
						</div>
					</div>

					<!-- Progress Bar -->
					<div class="relative h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
						<div :class="getProgressBarClass(budget)"
							:style="`width: ${calculateBudgetPercentage(budget)}%`"
							class="absolute top-0 left-0 h-full"></div>
					</div>

					<!-- Budget Labels -->
					<div class="flex justify-between text-xs text-gray-500">
						<div>Reste: {{ formatCurrency(budget.current_amount, budget.currency) }}</div>
						<div>{{ calculateBudgetPercentage(budget) }}% dépensé</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Swal from 'sweetalert2';

const props = defineProps({
	budgets: {
		type: Array,
		required: true
	}
});

const emit = defineEmits(['open-budget-details', 'create-budget'])

const handleCreateBudget = () => {
	try {
		emit('create-budget');
	} catch (error) {
		Swal.fire({
			icon: 'error',
			title: 'Oops...',
			text: 'Impossible de créer un nouveau budget. Veuillez réessayer.',
			confirmButtonColor: '#6366F1'
		});
		console.error('Error in create budget:', error);
	}
};

const searchQuery = ref('');
const sortOption = ref('name');

const filteredBudgets = computed(() => {
	let filtered = [...props.budgets];

	if (searchQuery.value.trim()) {
		const query = searchQuery.value.toLowerCase();
		filtered = filtered.filter(budget =>
			budget.name.toLowerCase().includes(query)
		);
	}

	filtered.sort((a, b) => {
		switch (sortOption.value) {
			case 'name':
				return a.name.localeCompare(b.name);
			case 'amount-desc':
				return b.initial_amount - a.initial_amount;
			case 'amount-asc':
				return a.initial_amount - b.initial_amount;
			case 'remaining-desc':
				return b.current_amount - a.current_amount;
			case 'remaining-asc':
				return a.current_amount - b.current_amount;
			default:
				return 0;
		}
	});

	return filtered;
});

const formatCurrency = (amount, currency) => {
	return new Intl.NumberFormat('fr-FR', {
		style: 'currency',
		currency
	}).format(amount);
};

const calculateBudgetPercentage = (budget) => {
	return Math.round((budget.initial_amount - budget.current_amount) / budget.initial_amount * 100);
};

const getRemainingClass = (budget) => {
	const percentage = calculateBudgetPercentage(budget);
	if (percentage > 90) return 'text-red-600';
	if (percentage > 75) return 'text-orange-500';
	if (percentage > 50) return 'text-yellow-500';
	return 'text-green-600';
};

const getProgressBarClass = (budget) => {
	const percentage = calculateBudgetPercentage(budget);
	if (percentage > 90) return 'bg-red-500';
	if (percentage > 75) return 'bg-orange-500';
	if (percentage > 50) return 'bg-yellow-500';
	return 'bg-green-500';
};

const formatRemainingText = (budget) => {
	const percentage = calculateBudgetPercentage(budget);
	if (percentage > 90) return 'Critique';
	if (percentage > 75) return 'Attention';
	if (percentage > 50) return 'Modéré';
	return 'Bon état';
};
</script>

<style scoped>
.budgets-grid-container {
	@apply p-4;
}

.budget-card {
	@apply relative border border-gray-100;
}

.empty-state {
	@apply flex flex-col items-center justify-center;
}

@media (max-width: 640px) {
	.budgets-grid-container {
		@apply px-2;
	}
}
</style>
