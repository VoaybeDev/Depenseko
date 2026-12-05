import databaseService from './DatabaseService';

function generateSalt(length = 16) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let salt = '';
    for (let i = 0; i < length; i++) {
        salt += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return salt;
}

async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + salt);

    const hashBuffer = await crypto.subtle.digest('SHA-256', data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    return hashHex;
}

class AuthService {
    constructor() {
        this.currentUser = null;
    }

    async checkAuth() {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            return this.currentUser;
        }
        return null;
    }

    async register(username, password) {
        try {
            const existingUser = await databaseService.query(
                'SELECT * FROM users WHERE username = ?',
                [username]
            );

            if (existingUser.values && existingUser.values.length > 0) {
                throw new Error('Nom d\'utilisateur déjà pris');
            }

            const salt = generateSalt();
            const passwordHash = await hashPassword(password, salt);

            const result = await databaseService.execute(
                'INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)',
                [username, passwordHash, salt]
            );

            const newUser = await databaseService.query(
                'SELECT id, username, created_at FROM users WHERE id = ?',
                [result.lastId]
            );

            if (newUser.values && newUser.values.length > 0) {
                this.currentUser = newUser.values[0];
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                return this.currentUser;
            }

            throw new Error('Erreur lors de la création de l\'utilisateur');
        } catch (error) {
            console.error('Register error:', error);
            throw error;
        }
    }

    async login(username, password) {
        try {

            const userResult = await databaseService.query(
                'SELECT id, username, password_hash, salt, created_at FROM users WHERE username = ?',
                [username]
            );

            if (!userResult.values || userResult.values.length === 0) {
                throw new Error('Utilisateur non trouvé');
            }

            const user = userResult.values[0];

            const passwordHash = await hashPassword(password, user.salt);

            if (passwordHash !== user.password_hash) {
                throw new Error('Mot de passe incorrect');
            }

            this.currentUser = {
                id: user.id,
                username: user.username,
                created_at: user.created_at
            };

            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            return this.currentUser;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

const authService = new AuthService();

export default authService;
