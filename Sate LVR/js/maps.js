import { CONFIG } from './config.js';

function buildWidgetUrl() {
  const { lng, lat, zoom } = CONFIG.office;
  const params = new URLSearchParams({
    ll: `${lng},${lat}`,
    z: String(zoom),
    pt: `${lng},${lat},pm2rdm`,
    lang: 'ru_RU',
    mode: 'search',
    text: CONFIG.office.address,
  });

  return `https://yandex.ru/map-widget/v1/?${params}`;
}

function initInteractiveMap(container) {
  if (!window.ymaps) return;

  window.ymaps.ready(() => {
    const { lat, lng, zoom, address } = CONFIG.office;
    const map = new window.ymaps.Map(container, {
      center: [lat, lng],
      zoom,
      controls: ['zoomControl', 'fullscreenControl'],
    });

    const placemark = new window.ymaps.Placemark(
      [lat, lng],
      {
        balloonContentHeader: 'LVR',
        balloonContentBody: address,
        hintContent: 'LVR — офис',
      },
      { preset: 'islands#orangeDotIcon' }
    );

    map.geoObjects.add(placemark);
    map.behaviors.disable('scrollZoom');
  });
}

export function initMaps() {
  const frame = document.querySelector('[data-yandex-map-frame]');
  const interactive = document.querySelector('[data-yandex-map]');

  if (frame) {
    frame.src = buildWidgetUrl();
  }

  if (!interactive || !CONFIG.yandexMapsApiKey) return;

  const script = document.createElement('script');
  script.src = `https://api-maps.yandex.ru/2.1/?apikey=${CONFIG.yandexMapsApiKey}&lang=ru_RU`;
  script.async = true;
  script.onload = () => initInteractiveMap(interactive);
  document.head.appendChild(script);
}
