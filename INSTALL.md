# Установка и проверка KCS для MediaPlatform

Подробная инструкция для Windows 10/11 и Linux/macOS находится в `INSTRUCTION_PR7.docx`. Этот файл — краткий технический дубль.

## 1. Требования

- Docker Desktop с включённым Linux containers (Windows/macOS) или Docker Engine + Compose v2 (Linux).
- Git.
- Node.js 22 LTS и npm.
- GitHub repository с GitHub Actions.
- Сервер BookStack, доступный из runner по HTTPS, либо self-hosted runner в частной сети.

## 2. BookStack

Из корня проекта:

```powershell
.\setup.ps1
```

или:

```bash
./setup.sh
```

Проверьте `docker compose -f compose.yaml ps`; интерфейс должен открываться по `http://localhost:6875`. Сразу измените пароль начальной администраторской записи и заведите индивидуального пользователя для API.

## 3. API user

В BookStack администратор:

1. Создаёт сервисную учётную запись.
2. Выдаёт ей право `Access System API` и полномочия на просмотр выбранной книги/главы и создание/редактирование страниц.
3. Открывает профиль → API Tokens → Create Token.
4. Сохраняет Token ID и Token Secret в менеджер секретов; секрет показывается только при создании.

## 4. Структура и первичные статьи

Установите зависимости и запустите первичное наполнение. При выполнении на локальном компьютере URL может быть localhost, так как команду запускаете вы, а не облачный runner.

```bash
npm install --no-audit --no-fund
npm run seed
```

Скрипт запишет ID книги/главы в `.local-bookstack-ids.json`. Эти ID понадобятся для GitHub Secrets.

## 5. GitHub Secrets и workflow

Добавьте `BOOKSTACK_URL`, `BOOKSTACK_API_ID`, `BOOKSTACK_API_SECRET`, `BOOKSTACK_BOOK_ID`, опционально `BOOKSTACK_CHAPTER_ID` в Repository secrets. Убедитесь, что URL разрешается и доступен с того runner, который указан в `runs-on`. Скопируйте `.github`, `package.json`, `scripts` и `docs/kcs` в корень репозитория, если комплект ведётся отдельно от MediaPlatform. Файл `package-lock.json` в комплект не включён; после `npm install` npm может сформировать его для закрепления разрешённых версий зависимостей.

## 6. Демонстрация

1. Откройте Issues → New issue.
2. Выберите `KCS — инфраструктура MediaPlatform`.
3. Заполните проблему, среду, причину, решение, проверку, ссылки и метки.
4. Создайте Issue; в Actions проверьте запуск workflow.
5. В BookStack проверьте новую статью.
6. Измените Issue — проверяется обновление существующей страницы.
7. Закройте Issue — статья должна отразить закрытое состояние.

Если workflow падает: HTTP 401/403 — проверить токен и роли; HTTP 404 — проверить URL и ID книги/главы; timeout/connection refused — проверить HTTPS, firewall и маршрутизацию runner к BookStack.
