# INNOROUTER-01

Сборка из чистого checkout с версией Node 22.13+ и отслеживаемым package-lock.json

```sh
npm ci
npx --yes --package=vite@8.3.4 vite --config deploy/vite.config.ts
# После остановки локального сервера
ROUTER_BASE=/innorouter/ npx --yes --package=vite@8.3.4 vite build --config deploy/vite.config.ts
docker build --platform linux/amd64 -t innorouter:01 .
docker save -o innorouter-01.tar innorouter:01
```

Сверить архитектуру Timeweb командой uname -m. Для aarch64 заменить amd64 на arm64.
Передать архив и compose.innorouter.yml по SSH в отдельный каталог после согласования.
Dockerfile упаковывает готовую сборку. Не использовать dist от vinext build.

Vinext beta.5 передаёт basePath в Vite base и RSC. Префикс не применяется автоматически к history.pushState и путям из JSX. Для штатного Vinext задан ROUTER_BASE=/innorouter без завершающего слеша. Для Timeweb выбран отдельный вход Vite в тот же клиентский компонент. Все маршруты обрабатывает браузер, API и серверных действий нет. NGINX возвращает index.html для глубоких ссылок. Это исключает зависимость от маршрутизации Wrangler, SSR и корневых /_next на общем домене. Статическая версия требует JavaScript. Исходный Compose остаётся для отката.

## Timeweb

Проверка рядом с действующим контейнером в каталоге новой версии

```sh
docker load -i innorouter-01.tar
ROUTER_PORT=127.0.0.1:18090 docker compose -p inno-check -f compose.innorouter.yml up -d
curl -fsS http://127.0.0.1:18090/innorouter/route/student/regulation
```

Проверить также через SSH-туннель в браузере. После успешной проверки и разрешения на переключение сохранить действующие правила доступа к порту, проверить их с учётом Docker. Не удалять старый контейнер и его каталог.

```sh
docker compose -p inno-check -f compose.innorouter.yml down
docker stop router-nspk
docker compose -p inno-live -f compose.innorouter.yml up -d
curl -fsS http://127.0.0.1:8090/innorouter/
```

## MIRCLASS-WEB-01

В существующий HTTPS server добавить содержимое mirclass.conf рядом с location / основного приложения, сохранив proxy_pass http://10.20.20.3:8000 и действующие ограничения доступа. Префикс сохраняется. Проверить наследование авторизации и защитных заголовков. DNS не меняется. Сохранить резервную копию конфига и выполнить nginx -t && nginx -s reload после согласования.

Проверить /innorouter → /innorouter/, /innorouter/#how, /innorouter/route/company/documentation, обновление карточки, логотипы и консоль браузера. Все локальные ресурсы должны идти под /innorouter/. Проверить прежнюю главную MIRCLASS и отсутствие Cookie, Authorization и Referer в запросе к upstream на стенде.

Откатить блок MIRCLASS из резервной копии и повторить проверку и reload. В каталоге новой версии выполнить

```sh
docker compose -p inno-live -f compose.innorouter.yml down
docker start router-nspk
curl -fsS http://127.0.0.1:8090/
```

## Границы защиты

Внешний HTTP в mirclass.conf предназначен только для стенда. До эксплуатации провести трафик через WireGuard и заменить IP на адрес туннеля, закрыв публичный доступ к 8090, либо использовать HTTPS с проверкой сертификата и mTLS. Сохранить сетевые ограничения для MIRCLASS-WEB-01 (80.85.253.3). Не передавать секреты в URL, параметры запроса проксируются. Запросы без тела и клиентских заголовков, Set-Cookie скрыт. Приложение не использует cookies или Web Storage. Общий origin позволяет скриптам обращаться к данным MIRCLASS и выполнять запросы от лица пользователя. Путь не обеспечивает изоляцию. Нужны доверенная сборка, HttpOnly/Secure для сеансов и контроль скриптов. При требовании строгой изоляции нужен отдельный origin.
