import { CONFIG } from './config.js';
import { auth } from './auth.js';

function formatDate(iso) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function getTier(points) {
  const tiers = [...CONFIG.bonus.tiers].sort((a, b) => b.min - a.min);
  return tiers.find((tier) => points >= tier.min) || tiers[tiers.length - 1];
}

export function getNextTier(points) {
  const tiers = [...CONFIG.bonus.tiers].sort((a, b) => a.min - b.min);
  return tiers.find((tier) => points < tier.min) || null;
}

function addHistoryEntry(user, { points, redeemed, historyItem }) {
  return auth.updateUser(user.email, (current) => ({
    ...current,
    points: points ?? current.points,
    redeemed: redeemed ?? current.redeemed,
    history: [
      {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        ...historyItem,
      },
      ...current.history,
    ].slice(0, 20),
  }));
}

export const bonus = {
  grantWelcome(user) {
    if (user.history.some((item) => item.type === 'welcome')) {
      return user;
    }

    return addHistoryEntry(user, {
      points: user.points + CONFIG.bonus.welcomePoints,
      historyItem: {
        type: 'welcome',
        title: 'Бонус за регистрацию',
        amount: CONFIG.bonus.welcomePoints,
      },
    });
  },

  grantReleaseSubmit(user) {
    return addHistoryEntry(user, {
      points: user.points + CONFIG.bonus.releaseSubmitPoints,
      historyItem: {
        type: 'release',
        title: 'Заявка на дистрибуцию',
        amount: CONFIG.bonus.releaseSubmitPoints,
      },
    });
  },

  redeem(user, rewardId) {
    const reward = CONFIG.bonus.rewards.find((item) => item.id === rewardId);
    if (!reward) throw new Error('Награда не найдена');

    if (user.redeemed.includes(rewardId)) {
      throw new Error('Вы уже получили эту награду');
    }

    if (user.points < reward.cost) {
      throw new Error(`Недостаточно баллов. Нужно ${reward.cost}, у вас ${user.points}`);
    }

    return addHistoryEntry(user, {
      points: user.points - reward.cost,
      redeemed: [...user.redeemed, rewardId],
      historyItem: {
        type: 'redeem',
        title: reward.title,
        amount: -reward.cost,
      },
    });
  },

  formatDate,
};
