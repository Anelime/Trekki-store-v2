"""Package the complete editable site, without source tooling or older archives."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
archive = root / "public/downloads/trekki-store-html-2026-12-07.zip"
readme = """TREKKI STORE — полный сайт, 7 декабря 2026

ОТКРЫТЬ САЙТ
Распакуйте ZIP и откройте index.html в браузере.
Все страницы содержат полный HTML. Для открытия сборка не нужна.
Квиз и фильтры работают при включённом JavaScript.

РЕДАКТИРОВАТЬ
Тексты и разметка — в 11 файлах *.html в корне.
Стили — в css/. Логика — в js/site.js (читаемый JavaScript без Vue).
Изображения — в assets/. Шрифты — в fonts/.
Для правки HTML не нужны компоненты, шаблонизатор или сборщик.
Общие шапка и подвал находятся прямо в каждой HTML-странице.

ЗАГРУЗИТЬ НА ХОСТИНГ
Сохраните копию текущего сайта. Загрузите содержимое архива в папку сайта,
сохраняя структуру css, js, assets, fonts. Главная страница — index.html.
Если сервер сначала открывает index.php, настройте вход на index.html.
Старые PHP-адреса при необходимости перенаправляются на соответствующие HTML.
Архив не изменяет настройки сервера, SSL, почты или DNS.
Пути к ресурсам относительные: сайт работает и в подпапке.

ДАННЫЕ И КОНТАКТЫ
Оператор: ИП Хлебов Виктор Викторович. Вопросы о данных: go@trekki.ru.
Телефон/WhatsApp: +7 921 952-64-10. Telegram: @vkspb.
Выбор сохраняется только в браузере. Сайт сам не отправляет сообщения.
Внешние счётчики аналитики в этой сборке отключены.
Политика и согласие находятся в privacy.html и consent.html.
Если на хостинге добавляются формы, аналитика или иные сервисы,
проверьте соответствие документов фактической обработке данных.

SHA256SUMS.txt — контрольные суммы файлов архива.
"""
changes = """TREKKI STORE — включённые доработки

- Сохранены исходные цвета, шрифты, первый экран с Эльбрусом и дизайн сайта.
- Заказ собирается в пяти шагах квиза; последний шаг — «Связь».
- Кнопки стоят на постоянной нижней панели, без прыжка к низу страницы.
- В шаге «Связь» компактное редактируемое сообщение без прокрутки панели.
- Telegram, WhatsApp, ВКонтакте, телефон, SMS; MAX заменён на ВКонтакте.
- Параметры заказа сохраняются между страницами; есть сброс и копирование.
- Проверка точного тиража: целое количество от 5 до 99 999.
- Пояснение к квизу находится под заголовком.
- Четыре сценария лонгсливов, включая снорклинг и бани.
- Отдельная сетка с капюшоном: 10 размеров и мерки A/B/C по таблице Виктора.
- Фон этой сетки совпадает с обычными лонгсливами, отличается от блока бафов.
- Матрица тканей развёрнута на полную ширину под пояснением.
- Политика и согласие оформлены отдельными страницами, ссылки — в подвале.
- Полное содержимое в HTML, стили в CSS, логика в JS, без Vue на сайте.

В архиве весь сайт, изображения и шрифты. Изменения хостинга и отдельные
проекты (горный квиз, личный сайт, лендинги путешествий) в него не входят.
"""
if not (dist / "index.html").exists():
    raise SystemExit("Run bun run build before packaging")
files = {
    str(path.relative_to(dist)): path.read_bytes()
    for path in sorted(dist.rglob("*"))
    if path.is_file() and path.relative_to(dist).parts[0] not in {"downloads", "review"}
}
files["README.txt"] = readme.encode("utf-8")
files["CHANGES.txt"] = changes.encode("utf-8")
files["SHA256SUMS.txt"] = "".join(f"{sha256(data).hexdigest()}  {name}\n" for name, data in files.items()).encode("utf-8")
archive.parent.mkdir(exist_ok=True)
with ZipFile(archive, "w", ZIP_DEFLATED, compresslevel=9) as package:
    for name, data in files.items():
        package.writestr(name, data)
with ZipFile(archive) as package:
    assert package.testzip() is None
    assert len([name for name in package.namelist() if name.endswith('.html')]) == 11
    assert not any(name.startswith(('downloads/', 'review/', 'node_modules/', 'src/')) for name in package.namelist())
print(f"{archive.name}: {archive.stat().st_size} bytes, {len(files)} files, ZIP integrity OK")
