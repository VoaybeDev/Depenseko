import { createRouter, createWebHistory } from 'vue-router'
import authService from '../services/AuthService'

import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import BudgetDetailView from '../views/BudgetDetailsView.vue'

const routes = [
	{
		path: '/login',
		component: LoginView,
		meta: { guest: true }
	},
	{
		path: '/register',
		component: RegisterView,
		meta: { guest: true }
	},
	{
		path: '/dashboard',
		component: DashboardView,
		meta: { requiresAuth: true }
	},
	{
		path: '/budget/:id',
		name: 'BudgetDetail',
		component: BudgetDetailView,
		meta: { requiresAuth: true }
	},
	{
		path: '/',
		redirect: '/dashboard'
	},
	{
		path: '/:catchAll(.*)',
		redirect: '/'
	}
]

const router = createRouter({
	history: createWebHistory(),
	routes,
})

router.beforeEach(async (to, _from, next) => {
	const user = await authService.checkAuth();

	if (to.meta.requiresAuth && !user) {
		return next('/login');
	}

	if (to.meta.guest && user) {
		return next('/dashboard');
	}

	next();
})

export default router
