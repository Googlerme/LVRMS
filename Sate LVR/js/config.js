export const CONFIG = {
  office: {
    address: 'Москва, Пресненская наб., 12',
    lat: 55.749633,
    lng: 37.537434,
    zoom: 16,
  },
  yandexMapsApiKey: '',
  bonus: {
    welcomePoints: 100,
    releaseSubmitPoints: 50,
    tiers: [
      { id: 'starter', name: 'Starter', min: 0, color: '#8a8a8a' },
      { id: 'artist', name: 'Artist', min: 200, color: '#cd7f32' },
      { id: 'pro', name: 'Pro', min: 500, color: '#c0c0c0' },
      { id: 'label', name: 'Label', min: 1000, color: '#ffd700' },
    ],
    rewards: [
      { id: 'discount5', title: 'Скидка 5% на дистрибуцию', cost: 200 },
      { id: 'priority', title: 'Приоритетная модерация', cost: 500 },
      { id: 'cover', title: 'Бесплатная обложка релиза', cost: 1000 },
    ],
  },
};
