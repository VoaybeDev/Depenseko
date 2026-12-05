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
							d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
					</svg>
				</div>
				<h1 class="text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight">Créer un compte</h1>
				<p class="text-gray-600 text-sm sm:text-base">Rejoignez DépenséKo pour gérer vos finances</p>
			</div>

			<form @submit.prevent="register" class="space-y-5">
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
							:class="{ 'ring-2 ring-red-200 border-red-400': errors.username }"
							placeholder="Choisissez un nom d'utilisateur" required minlength="3"
							@blur="validateField('username')" />
					</div>
					<p v-if="errors.username" class="mt-1 text-sm text-red-600">{{ errors.username }}</p>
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
							:class="{ 'ring-2 ring-red-200 border-red-400': errors.password }"
							placeholder="Créez un mot de passe sécurisé" required minlength="6"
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
					<p v-if="errors.password" class="mt-1 text-sm text-red-600">{{ errors.password }}</p>
				</div>

				<div>
					<label for="confirmPassword" class="form-label">Confirmer le mot de passe</label>
					<div class="relative mt-1">
						<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
									d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
							</svg>
						</div>
						<input :type="showPassword ? 'text' : 'password'" id="confirmPassword" v-model="confirmPassword"
							class="form-input pl-10 pr-4 py-3 text-sm sm:text-base w-full"
							:class="{ 'ring-2 ring-red-200 border-red-400': errors.confirmPassword }"
							placeholder="Confirmer votre mot de passe" required
							@blur="validateField('confirmPassword')" />
					</div>
					<p v-if="errors.confirmPassword" class="mt-1 text-sm text-red-600">{{ errors.confirmPassword }}</p>
				</div>

				<div class="flex items-center mt-4">
					<div class="relative flex items-center">
						<input type="checkbox" id="termsAccepted" v-model="termsAccepted"
							class="peer opacity-0 absolute h-5 w-5" required @blur="validateField('terms')" />
						<div
							class="w-5 h-5 border-2 rounded border-gray-300 peer-checked:border-indigo-500 peer-checked:bg-indigo-500 transition-all flex items-center justify-center">
							<svg v-show="termsAccepted" class="w-3 h-3 text-white" fill="none" stroke="currentColor"
								viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
									d="M5 13l4 4L19 7"></path>
							</svg>
						</div>
					</div>
				</div>
				<p v-if="errors.terms" class="mt-1 text-sm text-red-600">{{ errors.terms }}</p>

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
									d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
							</svg>
							{{ isLoading ? 'Création en cours...' : 'Créer mon compte' }}
						</span>
						<span
							class="absolute w-0 h-0 transition-all duration-300 ease-out bg-white rounded-full group-hover:w-full group-hover:h-56 opacity-10"></span>
					</button>
				</div>
			</form>

			<div class="text-center mt-6">
				<p class="text-gray-600">
					Vous avez déjà un compte ?
					<router-link to="/login"
						class="font-medium text-indigo-600 hover:text-indigo-800 hover:underline transition-colors">
						Se connecter
					</router-link>
				</p>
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
const confirmPassword = ref('');
const showPassword = ref(false);
const termsAccepted = ref(false);
const isLoading = ref(false);
const errors = reactive({
	username: '',
	password: '',
	confirmPassword: '',
	terms: ''
});

const validateField = (field) => {

	errors[field] = '';

	if (field === 'username') {
		if (!username.value?.trim()) {
			errors.username = 'Le nom d\'utilisateur est requis';
		} else if (username.value.length < 3) {
			errors.username = 'Le nom d\'utilisateur doit contenir au moins 3 caractères';
		}
	}

	if (field === 'password') {
		if (!password.value?.trim()) {
			errors.password = 'Le mot de passe est requis';
		} else if (password.value.length < 6) {
			errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
		}
	}

	if (field === 'confirmPassword') {
		if (password.value !== confirmPassword.value) {
			errors.confirmPassword = 'Les mots de passe ne correspondent pas';
		}
	}

	if (field === 'terms' && !termsAccepted.value) {
		errors.terms = 'Vous devez accepter les conditions d\'utilisation';
	}
};

const validateForm = () => {
	validateField('username');
	validateField('password');
	validateField('confirmPassword');
	validateField('terms');

	return !Object.values(errors).some(error => error);
};

const register = async () => {
	if (!validateForm()) {
		return;
	}

	try {
		isLoading.value = true;
		await authService.register(username.value, password.value);
		router.push('/dashboard');

		emit('notify',
			'Votre compte a été créé avec succès.',
			'success'
		);
	} catch (error) {
		console.error('Erreur d\'inscription:', error);

		emit('notify',
			error.message || 'Erreur lors de la création du compte',
			'error'
		);
	} finally {
		isLoading.value = false;
	}
};
</script>

<style scoped>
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
</style>
