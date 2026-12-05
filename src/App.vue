<template>
    <div class="min-h-screen bg-gradient-to-b from-indigo-50 to-purple-100 font-sans flex flex-col">
        <nav
            class="backdrop-blur-md bg-gradient-to-r from-indigo-600/95 to-purple-700/95 text-white shadow-xl p-3 fixed w-full top-0 z-40 transition-all duration-300">
            <div class="container mx-auto flex justify-between items-center">
                <router-link to="/" class="flex items-center space-x-2 group">
                    <div class="bg-white/10 p-2 rounded-lg group-hover:bg-white/20 transition-all duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg"
                            class="h-7 w-7 text-yellow-300 group-hover:text-yellow-200 transition-all" fill="none"
                            viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <span class="font-bold text-xl select-none group-hover:text-yellow-100 transition-colors">Depenseko
                        v1.1</span>
                </router-link>

                <div class="hidden md:flex items-center space-x-4">
                    <template v-if="!isLoggedIn">
                        <router-link to="/login" class="nav-link">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                            <span>Connexion</span>
                        </router-link>
                        <router-link to="/register" class="nav-button">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                            <span>S'inscrire</span>
                        </router-link>
                    </template>
                    <template v-else>
                        <router-link to="/dashboard" class="nav-link">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                            <span>Tableau de bord</span>
                        </router-link>
                        <button @click="logout" class="nav-link">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span>Déconnexion</span>
                        </button>
                    </template>
                </div>

                <button @click="toggleMobileMenu"
                    class="md:hidden bg-white/10 p-2 rounded-lg hover:bg-white/20 transition-colors"
                    aria-label="Toggle menu">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor">
                        <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M4 6h16M4 12h16M4 18h16" />
                        <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </nav>

        <transition enter-active-class="transition-all duration-300 ease-out"
            leave-active-class="transition-all duration-200 ease-in" enter-from-class="opacity-0 -translate-y-8"
            leave-to-class="opacity-0 -translate-y-8">
            <div v-if="mobileMenuOpen"
                class="md:hidden backdrop-blur-md bg-gradient-to-r from-indigo-600/95 to-purple-700/95 text-white fixed w-full top-16 z-30 shadow-2xl border-t border-white/10">
                <div class="container mx-auto px-4 py-3 flex flex-col space-y-2">
                    <template v-if="!isLoggedIn">
                        <router-link to="/login" class="mobile-nav-link" @click="closeMobileMenu">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                            <span>Connexion</span>
                        </router-link>
                        <router-link to="/register" class="mobile-nav-button" @click="closeMobileMenu">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                            <span>S'inscrire</span>
                        </router-link>
                    </template>
                    <template v-else>
                        <router-link to="/dashboard" class="mobile-nav-link" @click="closeMobileMenu">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                            <span>Tableau de bord</span>
                        </router-link>
                        <button @click="logout" class="mobile-nav-link text-left w-full">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span>Déconnexion</span>
                        </button>
                    </template>
                </div>
            </div>
        </transition>

        <transition enter-active-class="transition-all duration-300 ease-out"
            leave-active-class="transition-all duration-200 ease-in" enter-from-class="translate-y-[-100%] opacity-0"
            leave-to-class="translate-y-[-100%] opacity-0">
            <div v-if="notification.show" class="fixed top-20 right-0 left-0 mx-auto z-50 max-w-md flex justify-center">
                <div :class="notificationClasses" role="alert" aria-live="assertive" aria-atomic="true">
                    <div class="flex items-center">
                        <div :class="[
                            'rounded-full flex-shrink-0 w-10 h-10 flex items-center justify-center mr-3',
                            notification.type === 'success' ? 'bg-green-100' : 'bg-red-100'
                        ]">
                            <svg v-if="notification.type === 'success'" xmlns="http://www.w3.org/2000/svg"
                                class="h-6 w-6 text-green-600" viewBox="0 0 20 20" fill="currentColor"
                                aria-hidden="true">
                                <path fill-rule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clip-rule="evenodd" />
                            </svg>
                            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600"
                                viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fill-rule="evenodd"
                                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                    clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div class="flex-1">
                            <p class="font-medium">{{ notification.message }}</p>
                        </div>
                    </div>
                    <button @click="notification.show = false"
                        class="ml-4 text-gray-400 hover:text-gray-500 focus:outline-none">
                        <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>
        </transition>

        <main class="container mx-auto py-20 sm:px-[0px] lg:px-8 flex-grow">
            <router-view @notify="showNotification" />
        </main>

        <footer class="bg-gradient-to-r from-indigo-800 to-purple-900 text-white py-8 mt-auto">
            <div class="container mx-auto px-4">
                <div class="flex flex-col md:flex-row justify-between items-center">
                    <div class="mb-4 md:mb-0">
                        <div class="flex items-center justify-center md:justify-start">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-300 mr-2" fill="none"
                                viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span class="font-bold text-lg">Depenseko</span>
                        </div>
                        <p class="text-sm text-gray-300 mt-2 text-center md:text-left">© {{ new Date().getFullYear() }}
                            - Votre
                            application de gestion de budget</p>
                    </div>

                </div>
            </div>
        </footer>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import authService from './services/AuthService';

const router = useRouter();
const route = useRoute();
const mobileMenuOpen = ref(false);
const notification = ref({
    show: false,
    message: '',
    type: 'success',
});

const isLoggedIn = ref(false);

const updateAuthState = () => {
    isLoggedIn.value = authService.currentUser !== null;
};

watch(() => route.path, () => {
    closeMobileMenu();
    updateAuthState();
});

onMounted(async () => {
    try {
        await authService.checkAuth();
        updateAuthState();
    } catch (error) {
        showNotification('Erreur lors de la vérification de la connexion', 'error');
    }
});

const toggleMobileMenu = () => {
    mobileMenuOpen.value = !mobileMenuOpen.value;
};

const closeMobileMenu = () => {
    mobileMenuOpen.value = false;
};

const logout = async () => {
    try {
        authService.logout();
        updateAuthState();
        showNotification('Vous avez été déconnecté avec succès', 'success');
        router.push('/login');
    } catch (error) {
        showNotification('Erreur lors de la déconnexion', 'error');
    } finally {
        closeMobileMenu();
    }
};

const showNotification = (message, type = 'success') => {
    notification.value = { show: true, message, type };
    setTimeout(() => {
        notification.value.show = false;
    }, 4000);
};

const notificationClasses = computed(() => {
    const base = 'rounded-xl p-4 shadow-2xl flex items-center justify-between w-full backdrop-blur-md border';
    return {
        success: `${base} bg-green-50/95 text-green-800 border-green-200`,
        error: `${base} bg-red-50/95 text-red-800 border-red-200`
    }[notification.value.type];
});
</script>

<style scoped>
.nav-link {
    @apply flex items-center px-4 py-2 rounded-lg transition-all duration-200 hover:bg-white/15 hover:shadow-md cursor-pointer select-none;
}

.nav-button {
    @apply flex items-center bg-gradient-to-r from-yellow-400 to-yellow-500 text-indigo-900 px-5 py-2 rounded-lg font-medium transition-all duration-200 hover:shadow-lg hover:from-yellow-300 hover:to-yellow-400 cursor-pointer select-none;
}

.mobile-nav-link {
    @apply flex items-center py-3 px-4 rounded-lg transition-all duration-200 hover:bg-white/15 active:bg-white/20 cursor-pointer select-none;
}

.mobile-nav-button {
    @apply flex items-center py-3 px-4 rounded-lg bg-gradient-to-r from-yellow-400 to-yellow-500 text-indigo-900 font-medium transition-all hover:from-yellow-300 hover:to-yellow-400 active:opacity-90 cursor-pointer select-none;
}

.router-link-active.nav-link,
.router-link-exact-active.nav-link {
    @apply bg-white/20 shadow-inner;
}

.router-link-active.mobile-nav-link,
.router-link-exact-active.mobile-nav-link {
    @apply bg-white/20;
}
</style>
