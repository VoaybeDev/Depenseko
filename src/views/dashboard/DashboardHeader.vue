<template>
	<header
		class="dashboard-header bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl shadow-lg p-4 md:p-6 mb-6">
		<div class="container mx-auto">
			<div class="flex flex-col md:flex-row items-start md:items-center justify-between">
				<!-- Left side with greeting and date -->
				<div class="greeting-section mb-4 md:mb-0">
					<h1 class="text-2xl md:text-3xl font-bold text-white mb-1">
						<span class="greeting-animation">👋 Bonjour, {{ formattedUserName }}!</span>
					</h1>
					<p class="text-indigo-100 text-sm md:text-base">
						<span class="inline-flex items-center">
							<CalendarIcon class="w-4 h-4 mr-1" />
							{{ currentDate }}
						</span>
					</p>
				</div>

				<!-- Right side with action buttons -->
				<div class="actions-section flex items-center space-x-3">

					<!-- New budget button -->
					<button @click="handleCreateBudget"
						class="create-budget-btn flex items-center space-x-2 bg-white text-indigo-700 font-medium py-2 px-4 rounded-lg hover:bg-indigo-100 transition-colors shadow-md"
						aria-label="Créer un nouveau budget">
						<PlusIcon class="w-5 h-5" />
						<span class="hidden sm:inline">Nouveau Budget</span>
					</button>
				</div>
			</div>
		</div>
	</header>
</template>

<script setup>
	import { ref, computed, onMounted, watch, nextTick } from 'vue';
	import Swal from 'sweetalert2';

	import {
		CalendarIcon,
		MagnifyingGlassIcon,
		BellIcon,
		PlusIcon,
		XMarkIcon
	} from '@heroicons/vue/24/outline';

	const props = defineProps({
		userName: {
			type: String,
			default: ''
		}
	});

	const emit = defineEmits(['create-budget']);

	const searchVisible = ref(false);

	const currentDate = computed(() => {
		return new Date().toLocaleDateString('fr-FR', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	});

	const formattedUserName = computed(() => {
		if (!props.userName) return 'Invité';
		return props.userName.charAt(0).toUpperCase() + props.userName.slice(1);
	});

	watch(() => props.notifications, (newNotifications) => {
		notificationCount.value = newNotifications.filter(n => !n.read).length;
	}, { immediate: true, deep: true });

	const clearSearch = () => {
		searchQuery.value = '';
		searchInput.value?.focus();
	};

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
</script>

<style scoped>
.dashboard-header {
	position: relative;
	overflow: hidden;
}

.dashboard-header::before {
	content: "";
	position: absolute;
	top: -50%;
	left: -50%;
	width: 200%;
	height: 200%;
	background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 60%);
	animation: pulse 15s infinite;
	z-index: 1;
	pointer-events: none;
}

@keyframes pulse {
	0% {
		transform: scale(1);
		opacity: 0.5;
	}

	50% {
		transform: scale(1.05);
		opacity: 0.7;
	}

	100% {
		transform: scale(1);
		opacity: 0.5;
	}
}

.rotate-animation {
	animation: rotate-icon 0.5s ease-in-out;
}

@keyframes rotate-icon {
	0% {
		transform: rotate(0deg);
	}

	100% {
		transform: rotate(360deg);
	}
}

.greeting-animation {
	display: inline-block;
	animation: greeting-wave 1.5s ease-in-out;
}

@keyframes greeting-wave {
	0% {
		transform: translate(0, 0);
	}

	20% {
		transform: translate(-5px, -5px);
	}

	40% {
		transform: translate(0, 0);
	}

	60% {
		transform: translate(-5px, -5px);
	}

	80% {
		transform: translate(0, 0);
	}
}

.action-btn {
	position: relative;
	overflow: hidden;
}

.action-btn::after {
	content: "";
	position: absolute;
	top: 50%;
	left: 50%;
	width: 100%;
	height: 100%;
	background-color: rgba(255, 255, 255, 0.2);
	transform: translate(-50%, -50%) scale(0);
	border-radius: 50%;
	opacity: 0;
	transition: transform 0.5s, opacity 0.5s;
}

.action-btn:active::after {
	transform: translate(-50%, -50%) scale(2);
	opacity: 1;
	transition: transform 0s, opacity 0.3s;
}

.notification-badge {
	box-shadow: 0 0 0 2px #4f46e5;
}

.create-budget-btn {
	transition: transform 0.2s;
}

.create-budget-btn:hover {
	transform: translateY(-2px);
}

.create-budget-btn:active {
	transform: translateY(1px);
}

.search-bar-container {
	animation: slide-down 0.3s ease-out;
}

@keyframes slide-down {
	from {
		opacity: 0;
		transform: translateY(-10px);
	}

	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
