import { createApp } from 'vue'
import App from './App.vue'
import { createI18n } from 'vue-i18n'
import './assets/tailwind.css'
import databaseService from './services/DatabaseService'
import authService from './services/AuthService'
import router from './router'

const i18n = createI18n({
  locale: 'fr',
  fallbackLocale: 'en',
  messages: {
    fr: {
      login: {
        title: 'Connexion',
        username: 'Nom d\'utilisateur',
        password: 'Mot de passe',
        login: 'Se connecter',
        register: 'S\'inscrire',
        noAccount: 'Pas encore de compte?'
      },
      register: {
        title: 'Inscription',
        username: 'Nom d\'utilisateur',
        password: 'Mot de passe',
        confirmPassword: 'Confirmer le mot de passe',
        register: 'S\'inscrire',
        hasAccount: 'Déjà un compte?'
      },
      budget: {
        title: 'Mes budgets',
        create: 'Créer un budget',
        name: 'Nom',
        initialAmount: 'Montant initial',
        currentAmount: 'Montant actuel',
        currency: 'Devise',
        actions: 'Actions'
      },
      transaction: {
        title: 'Transactions',
        expense: 'Dépense',
        income: 'Gain',
        amount: 'Montant',
        description: 'Description',
        category: 'Catégorie',
        date: 'Date',
        actions: 'Actions'
      },
      common: {
        save: 'Enregistrer',
        cancel: 'Annuler',
        delete: 'Supprimer',
        edit: 'Modifier',
        back: 'Retour',
        logout: 'Déconnexion'
      },
      errors: {
        required: 'Ce champ est obligatoire',
        passwordMismatch: 'Les mots de passe ne correspondent pas',
        usernameExists: 'Ce nom d\'utilisateur existe déjà',
        loginFailed: 'Nom d\'utilisateur ou mot de passe incorrect',
        databaseError: 'Erreur de base de données'
      }
    },
    en: {
    }
  }
})

const app = createApp(App);
app.use(i18n);
app.use(router);
app.config.globalProperties.$db = databaseService;
app.config.globalProperties.$auth = authService;

app.mount('#app');

const initServices = async () => {
  try {
    await databaseService.init();

    await authService.checkAuth();

  } catch (error) {
    console.error('Failed to initialize services:', error);
  }
}

initServices();
