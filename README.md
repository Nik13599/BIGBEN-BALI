# BALI BIG BEN — Photoreal Edition

Главная страница `index.html` — автономная фотозона с адаптивной шириной от 9:16 до 1024:1648 на основе согласованного фотореалистичного изображения. Фон и основной код встроены в index.html. Для автономного запуска достаточно открыть этот файл. Часы и календарь используют Europe/Minsk, отсчёт — до 01.01.2027 00:00 Минск.

Демо: https://bigben-bali-preview.kolyaselekh.workers.dev/

Клавиши: F — полноэкранный режим, H — часовое шоу, N — тест Нового года, L — реальное время. Автоматические события в :00, :15, :30 и :45. Плоские анимации обезьяны и попугая удалены. До интеграции подходящих лицензированных 3D-моделей вместо них работают световые эффекты. Зеркальные боковые части удалены: единственное исходное изображение масштабируется пропорционально, на более широком экране применяется кадрирование снизу с сохранением верхней части башни. На экране 9:16 сохраняется исходная композиция. Слой световых эффектов использует ту же геометрию, без дублирования лампочек. Фон статический, эффекты света, снег и стрелки динамические. Фактическое совпадение краёв экрана с физической стеной и работа на LED-панели требуют проверки на месте.

Предыдущая процедурная WebGL-версия сохранена в `classic-3d.html`, вместе с `cinematic.js` и `vendor/`. Three.js r159 распространяется по лицензии MIT (см. `vendor/THREE-LICENSE.txt`).

Онлайн-демо обновляется отдельным развёртыванием Cloudflare Worker; автоматическое CI/CD из GitHub не настроено.

## Cinematic Light v5

Цветокоррекция исходного фотореалистичного фона, мерцание привязано к ярким точкам гирлянд на самом изображении. Три слоя снега с разной резкостью и скоростью, мягкие отражённые засветки, искры с инерцией и шлейфом, уточнённые металлические стрелки. Фон остаётся растровым; полноценные 3D-модели животных не подключены.

## Текущая версия

Поезд, рельсы и управление поездом удалены из активной фотозоны. Экспериментальный код christmas-train.js сохранён в репозитории, но не загружается.

## Grand Clock Facade — отдельная версия

- `index.html` — прежняя тропическая фотозона без изменений.
- `facade.html` — отдельная фронтальная композиция 9:16 без крыши и окружающего тропического фона, с увеличенным циферблатом, живым календарём, датой и отсчётом до Нового года.
- Демо: https://bigben-bali-preview.kolyaselekh.workers.dev/facade.html
- Оба файла автономные. Во второй версии используются фрагменты исходной фотореалистичной архитектуры и динамические SVG/Canvas-слои, а не полноценная 3D-модель.

## LED Facade — material edition

`facade.html` uses revised cast-concrete microstructure, aged bronze, a machined annular bezel, satin enamel dial with upright Roman numerals and beveled 3D hands. Orthographic camera and SVG overlay keep a circular dial and all calendar/countdown content visible at aspect ratios from 9:16 to approximately 0.621:1; wider portrait installations receive extra stone at the sides in WebGL. The original raster/SVG fallback remains 9:16. `index.html` remains the original tropical installation. The existing Minsk clock, calendar and New Year show are unchanged. Physical LED color/brightness and GPU performance still need on-site verification.
