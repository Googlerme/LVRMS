const USERS_KEY = 'lvr_users';
const SESSION_KEY = 'lvr_session';

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

export const auth = {
  getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  },

  getCurrentUser() {
    const session = this.getSession();
    if (!session?.email) return null;

    const user = readUsers().find((item) => item.email === session.email);
    return user ? sanitizeUser(user) : null;
  },

  isAuthenticated() {
    return Boolean(this.getCurrentUser());
  },

  async register({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readUsers();

    if (users.some((user) => user.email === normalizedEmail)) {
      throw new Error('Пользователь с таким email уже зарегистрирован');
    }

    if (password.length < 6) {
      throw new Error('Пароль должен содержать минимум 6 символов');
    }

    const user = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      points: 0,
      history: [],
      redeemed: [],
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    writeUsers(users);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: normalizedEmail }));

    return sanitizeUser(user);
  },

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = readUsers().find((item) => item.email === normalizedEmail);

    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    const passwordHash = await hashPassword(password);
    if (user.passwordHash !== passwordHash) {
      throw new Error('Неверный email или пароль');
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ email: normalizedEmail }));
    return sanitizeUser(user);
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY);
  },

  updateUser(email, updater) {
    const users = readUsers();
    const index = users.findIndex((user) => user.email === email);
    if (index === -1) return null;

    users[index] = updater(users[index]);
    writeUsers(users);

    const session = this.getSession();
    if (session?.email === email) {
      return sanitizeUser(users[index]);
    }

    return sanitizeUser(users[index]);
  },
};
