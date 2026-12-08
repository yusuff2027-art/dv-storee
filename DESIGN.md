# D&V STORE — дизайн-бриф (актуальное состояние)

## 1. Позиционирование
D&V STORE (dv-store.ru) — магазин новой и выкупленной техники в Москве. Сайт должен ощущаться как
точный, спокойный, слегка премиальный инструмент подбора, а не как витрина с кричащей скидкой.
Плотная типографика, тонкие линии 1px, минимум декоративных теней.

## 2. Тема: black & gold
- `#0b0b0b` — фон страницы (графит)
- `#101010` — альтернативные секции
- `#151515` / `#1c1c1c` — карточки и поверхности
- `#2a2a2a` — линии и границы
- `#d4af37` — золото: акцент, цены, CTA, номера, один акцент в H1
- `#f2f2f0` — основной текст, `#a5a5a0` — вторичный текст

Золото дозировано: цена, один акцент в H1, счётчики, иконки контактов.
Типографика — системный стек `Inter, Segoe UI, system-ui, -apple-system, Arial`, без внешних CDN.
H1 — `clamp(30px, 5.2vw, 54px)`, интерлиньяж 1.15, трекинг −0.01em; подписи — капитель с разрядкой 0.12–0.16em.

## 3. Структура разделов
- `index.html` — главная: hero, плитки категорий с новыми обложками, блок «О компании» с фото входа
  салона `images/store/facade_entrance.jpg`, блок заявки на выкуп (`POST /f/buyout`).
- `akcii.html` — акции и спецпредложения.
- `uslugi.html` — услуги: выкуп техники, ремонт и оплата.
- `catalog/` — 10 страниц категорий: smartphones, planshety, aksessuary, bu, vse-modeli,
  chasy-naushniki-kamery, igrovye-pristavki, noutbuki-kompyutery, tovary-dlya-doma, krasota-i-zdorove.
- `docs/` — privacy, terms, consent.
- `assets/css/` — style, categories, lp, premium, anim, nobadge.
- `assets/js/` — catalog, catalog_data, products, site, trade, motion, anim, assistant, lead, lp.
- `assets/data/` — prices.json, photos.json, own_photo_map.json, market_ipoint.json,
  ipoint_photos_manifest.json, catalog_photos_manifest.json, illustr_photos_manifest.json,
  store_photos_manifest.json.

## 4. Медиа
- `images/tiles/` — 10 обложек категорий (Jpeg, ~60 КБ каждая).
- `images/illustr/` — баннеры и иллюстрации разделов.
- `images/brands/` — 10 SVG-логотипов брендов.
- `images/store/` — только фото входа салона `facade_entrance.jpg`.
- `images/products/` — фирменные (`own_*`) и рабочие (`photo_*`) съёмки товаров.
- `images/ipoint/` — рыночные позиции с i-point.
- `images/stock/` — 3 баннера услуг (ремонт, оплата, выкуп).

## 5. Галерея салона удалена
- Галерея салона удалена: страница-галерея и её медиа (`images/store/showcase_*`,
  `images/store/banner_new_showcase.jpg`, `images/catalog/*`, `images/stock/banner_new_devices_mix_*`)
  убраны из сборки и из репозитория. Осталось единственное фото — вход в салон.
- Фото товаров вынесены в `images/products/` (`own_*` — фирменные съёмки, `photo_*` — рабочие фото),
  `images/ipoint/` — рыночные позиции.
- `assets/js/catalog_photos.js` удалён: каталог берёт фото из `assets/data/*.json`.

## 6. Источники фото и лицензии
- `images/products/own_*` — собственные фирменные съёмки D&V STORE, лицензия владельца.
- `images/products/photo_*` и `images/store/*` — рабочие фото магазина, лицензия владельца.
- `images/ipoint/*` — фото с i-point (avito/i-point): лицензия **не подтверждена**, использовать с осторожностью.
- Фоны и стоковые иллюстрации — Pexels (free license), атрибуция ведётся в `CREDITS-photos.md`.
- `images/illustr/*` — иллюстрации с Wikimedia Commons и Pexels, авторы указаны в `CREDITS-photos.md`.

## 7. Технические заметки
- Цены в реальном времени: `https://dvstore-prices.spru.run/api/prices`.
- Заявки: `POST /f/buyout` (форма `data-spru-form`), обработчик скрытого поля `_gotcha` добавляется Pages-интеграцией.
- Локальная сборка: скрипт `build_dvstore_v2.py` (Python 3.12, /home/sandbox/venv), вход — `dv_store_shop_bot/data/seed.json`
  и `/workspace/tmp/photos`. Скрипт живёт в рабочей папке Pages-источника и в репозиторий не коммитится:
  в репозитории лежит только собранный сайт. Сборка детерминирована — две сборки дают одинаковый md5 `index.html`.
- Синхронизация с live: workflow `.github/workflows/import-site.yml` тянет файлы с `https://dv-store.ru`,
  вычищает вставку Spru (бейдж-скрипт и honeypot-поле `_gotcha`) и подчищает устаревшие файлы.
