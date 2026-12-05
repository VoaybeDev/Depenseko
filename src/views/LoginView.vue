<template>
	<div class="flex justify-center items-center min-h-[calc(100dvh-160px)] px-4 sm:px-0">
		<div
			class="card w-full max-w-md bg-white rounded-xl shadow-lg p-6 sm:p-8 transition-all duration-300 hover:shadow-xl">
			<div class="text-center mb-8 space-y-3">
				<div
					class="inline-flex p-3 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 mb-4 transition-all duration-300 hover:scale-105 hover:from-indigo-200 hover:to-purple-200">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-indigo-600" fill="none"
						viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
							d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
					</svg>
				</div>
				<h1 class="text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight">Connexion</h1>
				<p class="text-gray-600 text-sm sm:text-base">Gérez vos finances en toute simplicité</p>
			</div>

			<transition enter-active-class="transition-all duration-300 ease-out"
				leave-active-class="transition-all duration-200 ease-in"
				enter-from-class="opacity-0 transform -translate-y-4"
				leave-to-class="opacity-0 transform -translate-y-4">
				<div v-if="errorMsg"
					class="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-start">
					<div class="flex-shrink-0 mr-2 mt-0.5">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
							<path fill-rule="evenodd"
								d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
								clip-rule="evenodd" />
						</svg>
					</div>
					<div class="flex-1 text-sm">{{ errorMsg }}</div>
					<button @click="errorMsg = ''"
						class="ml-auto flex-shrink-0 text-red-500 hover:text-red-700 focus:outline-none">
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
								d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>
			</transition>

			<form @submit.prevent="login" class="space-y-5">
				<div>
					<label for="username" class="form-label">Nom d'utilisateur</label>
					<div class="relative mt-1">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<svg class="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
									clip-rule="evenodd" />
							</svg>
						</div>
						<input type="text" id="username" v-model="username"
							class="form-input pl-10 pr-4 py-3 text-sm sm:text-base w-full"
							:class="{ 'ring-2 ring-red-200 border-red-400': validationErrors.username }"
							placeholder="Entrez votre nom d'utilisateur" required autocomplete="username"
							@blur="validateField('username')" />
					</div>
					<p v-if="validationErrors.username" class="mt-1 text-sm text-red-600">{{ validationErrors.username
						}}</p>
				</div>

				<div>
					<label for="password" class="form-label">Mot de passe</label>
					<div class="relative mt-1">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
							</svg>
						</div>
						<input :type="showPassword ? 'text' : 'password'" id="password" v-model="password"
							class="form-input pl-10 pr-12 py-3 text-sm sm:text-base w-full"
							:class="{ 'ring-2 ring-red-200 border-red-400': validationErrors.password }"
							placeholder="••••••••" required autocomplete="current-password"
							@blur="validateField('password')" />
						<button type="button" @click="showPassword = !showPassword"
							class="absolute inset-y-0 right-0 pr-3 flex items-center focus:outline-none"
							:aria-label="showPassword ? 'Cacher le mot de passe' : 'Afficher le mot de passe'">
							<svg v-if="!showPassword" class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none"
								stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
							</svg>
							<svg v-else class="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none"
								stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
							</svg>
						</button>
					</div>
					<p v-if="validationErrors.password" class="mt-1 text-sm text-red-600">{{ validationErrors.password
						}}</p>
				</div>

				<div>
					<button type="submit"
						class="btn btn-primary relative w-full py-3 px-4 text-sm sm:text-base font-medium flex justify-center items-center space-x-2 overflow-hidden group"
						:disabled="isLoading" :class="{ 'opacity-85 cursor-not-allowed': isLoading }">
						<span class="relative z-10 flex items-center">
							<svg v-if="isLoading" class="animate-spin h-5 w-5 mr-2 text-white"
								xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
								<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
									stroke-width="4"></circle>
								<path class="opacity-75" fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
								</path>
							</svg>
							<svg v-else class="h-5 w-5 mr-2 text-white transition-transform group-hover:scale-110"
								fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
							</svg>
							{{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}
						</span>
						<span
							class="absolute w-0 h-0 transition-all duration-300 ease-out bg-white rounded-full group-hover:w-full group-hover:h-56 opacity-10"></span>
					</button>
				</div>
			</form>

			<div class="relative my-6">
				<div class="absolute inset-0 flex items-center">
					<div class="w-full border-t border-gray-200"></div>
				</div>
				<div class="relative flex justify-center text-sm">
					<span class="px-2 bg-white text-gray-500">ou</span>
				</div>
			</div>

			<div class="space-y-5">
				<div class="text-center">
					<p class="text-gray-600">
						Pas encore de compte ?
						<router-link to="/register"
							class="font-medium text-indigo-600 hover:text-indigo-800 hover:underline transition-colors">
							S'inscrire maintenant
						</router-link>
					</p>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import authService from '../services/AuthService';

const router = useRouter();
const emit = defineEmits(['notify']);
const username = ref('');
const password = ref('');
const showPassword = ref(false);
const isLoading = ref(false);
const errorMsg = ref('');

const validationErrors = reactive({
	username: '',
	password: ''
});

const validateField = (field) => {
	if (field === 'username') {
		validationErrors.username = !username.value?.trim()
			? 'Le nom d\'utilisateur est requis'
			: '';
	}

	if (field === 'password') {
		validationErrors.password = !password.value?.trim()
			? 'Le mot de passe est requis'
			: password.value.length < 4
				? 'Le mot de passe doit contenir au moins 4 caractères'
				: '';
	}

	return !validationErrors.username && !validationErrors.password;
};

const validateForm = () => {
	validateField('username');
	validateField('password');

	return !validationErrors.username && !validationErrors.password;
};

const login = async () => {
	errorMsg.value = '';

	if (!validateForm()) return;

	try {
		isLoading.value = true;
		await authService.login(username.value, password.value);

		emit('notify', 'Connexion réussie! Bienvenue ' + username.value, 'success');
		router.push('/dashboard');
	} catch (error) {
		console.error('Erreur de connexion:', error);

		if (error.message.includes('Utilisateur non trouvé')) {
			errorMsg.value = "Ce nom d'utilisateur n'existe pas. Vérifiez votre saisie ou inscrivez-vous.";
		} else if (error.message.includes('Mot de passe incorrect')) {
			errorMsg.value = "Mot de passe incorrect. Veuillez réessayer.";
			validationErrors.password = "Mot de passe incorrect";
			password.value = '';
		} else {
			errorMsg.value = error.message || "Une erreur s'est produite lors de la connexion. Veuillez réessayer.";
		}

		emit('notify', errorMsg.value, 'error');
	} finally {
		isLoading.value = false;
	}
};

</script>

<style scoped>
.card {
	@apply bg-white rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl;
}

.form-label {
	@apply block text-sm font-medium text-gray-700 mb-1;
}

.form-input {
	@apply w-full rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 shadow-sm transition-colors duration-200;
}

.btn-primary {
	@apply bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:translate-y-px;
}

@keyframes spin {
	to {
		transform: rotate(360deg);
	}
}

.animate-spin {
	animation: spin 1s linear infinite;
}

@keyframes ripple {
	to {
		transform: scale(4);
		opacity: 0;
	}
}
</style>
