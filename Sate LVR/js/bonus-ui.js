import { CONFIG } from './config.js';
import { auth } from './auth.js';
import { bonus, getTier, getNextTier } from './bonus.js';
import { escapeHtml } from './utils.js';

const SELECTORS = {
  bonusPoints: '[data-bonus-points]',
  bonusTier: '[data-bonus-tier]',
  bonusProgress: '[data-bonus-progress]',
  bonusProgressHint: '[data-bonus-progress-hint]',
  rewardList: '[data-reward-list]',
  historyList: '[data-history-list]',
  profileName: '[data-profile-name]',
  profileEmail: '[data-profile-email]',
  profileSince: '[data-profile-since]',
  profilePoints: '[data-profile-points]',
};

function renderRewards(user, onUpdate) {
  const list = document.querySelector(SELECTORS.rewardList);
  if (!list) return;

  list.innerHTML = CONFIG.bonus.rewards.map((reward) => {
    const redeemed = user.redeemed.includes(reward.id);
    const canAfford = user.points >= reward.cost;
    const disabled = redeemed || !canAfford;

    return `
      <li class="reward-item">
        <div class="reward-item__info">
          <strong>${escapeHtml(reward.title)}</strong>
          <span>${reward.cost} баллов</span>
        </div>
        <button
          class="btn btn--ghost btn--sm"
          type="button"
          data-reward-id="${reward.id}"
          ${disabled ? 'disabled' : ''}
        >
          ${redeemed ? 'Получено' : 'Обменять'}
        </button>
      </li>
    `;
  }).join('');

  list.querySelectorAll('[data-reward-id]').forEach((button) => {
    button.addEventListener('click', () => {
      try {
        bonus.redeem(user, button.dataset.rewardId);
        onUpdate();
      } catch (error) {
        alert(error.message);
      }
    });
  });
}

function renderHistory(user) {
  const list = document.querySelector(SELECTORS.historyList);
  if (!list) return;

  if (!user.history.length) {
    list.innerHTML = '<li class="history-list__empty">Пока нет операций</li>';
    return;
  }

  list.innerHTML = user.history.map((item) => {
    const sign = item.amount > 0 ? '+' : '';
    const className = item.amount > 0 ? 'is-positive' : 'is-negative';

    return `
      <li class="history-item">
        <div>
          <strong>${escapeHtml(item.title)}</strong>
          <span class="history-item__date">${bonus.formatDate(item.date)}</span>
        </div>
        <span class="history-item__amount ${className}">${sign}${item.amount}</span>
      </li>
    `;
  }).join('');
}

export function renderBonusDashboard(onUpdate = () => {}) {
  const user = auth.getCurrentUser();
  if (!user) return;

  const tier = getTier(user.points);
  const nextTier = getNextTier(user.points);

  const pointsEl = document.querySelector(SELECTORS.bonusPoints);
  if (pointsEl) pointsEl.textContent = String(user.points);

  const tierEl = document.querySelector(SELECTORS.bonusTier);
  if (tierEl) {
    tierEl.textContent = tier.name;
    tierEl.style.color = tier.color;
  }

  const progressEl = document.querySelector(SELECTORS.bonusProgress);
  const hintEl = document.querySelector(SELECTORS.bonusProgressHint);

  if (progressEl && hintEl) {
    if (nextTier) {
      const range = nextTier.min - tier.min;
      const progress = ((user.points - tier.min) / range) * 100;
      progressEl.style.width = `${Math.min(progress, 100)}%`;
      hintEl.textContent = `До уровня ${nextTier.name}: ${nextTier.min - user.points} баллов`;
    } else {
      progressEl.style.width = '100%';
      hintEl.textContent = 'Вы достигли максимального уровня';
    }
  }

  renderRewards(user, onUpdate);
  renderHistory(user);
}

export function renderProfile() {
  const user = auth.getCurrentUser();
  if (!user) return;

  const nameEl = document.querySelector(SELECTORS.profileName);
  const emailEl = document.querySelector(SELECTORS.profileEmail);
  const sinceEl = document.querySelector(SELECTORS.profileSince);
  const pointsEl = document.querySelector(SELECTORS.profilePoints);

  if (nameEl) nameEl.textContent = user.name;
  if (emailEl) emailEl.textContent = user.email;
  if (sinceEl) sinceEl.textContent = bonus.formatDate(user.createdAt);
  if (pointsEl) pointsEl.textContent = String(user.points);
}

export function refreshCabinet(onUpdate) {
  renderProfile();
  renderBonusDashboard(onUpdate);
}
