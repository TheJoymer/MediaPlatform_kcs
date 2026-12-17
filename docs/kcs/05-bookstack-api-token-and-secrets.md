# Настройка API-пользователя BookStack и GitHub Secrets

**Область:** Администрирование и DevOps / Интеграции  
**Статус:** инструкция; фактическое создание токена выполняется администратором экземпляра BookStack  
**Ключевые слова:** `bookstack-api`, `api-token`, `github-secrets`, `security`

## Проблема

Workflow должен создавать и обновлять страницы BookStack через API, но секреты доступа нельзя хранить в Git или печатать в CI-логах.

## Среда

- BookStack доступен по `BOOKSTACK_URL` из runner.
- GitHub repository с включённым GitHub Actions.
- Сервисная учётная запись BookStack с ограниченными правами.

## Причина

BookStack API использует идентификатор и секрет токена. Без соответствующей роли/разрешений запросы к API не смогут создавать и обновлять статьи. Хранение токена в YAML или исходном коде приводит к раскрытию доступа.

## Решение

1. Создать в BookStack отдельного пользователя, например `github-kcs-bot`.
2. Назначить роль с доступом к System API и минимальными полномочиями на чтение книги и создание/редактирование страниц в целевом разделе. Если скрипт создаёт книгу и главу, временно требуются полномочия на эти операции; в обычном CI лучше заранее создать структуру и оставить боту права на страницы.
3. В профиле пользователя открыть API Tokens, создать токен и безопасно сохранить `Token ID` и `Token Secret`.
4. В GitHub открыть Settings → Secrets and variables → Actions → New repository secret.
5. Создать секреты:
   - `BOOKSTACK_URL` — базовый HTTPS URL BookStack без `/api`;
   - `BOOKSTACK_API_ID` — Token ID;
   - `BOOKSTACK_API_SECRET` — Token Secret;
   - `BOOKSTACK_BOOK_ID` — ID книги;
   - `BOOKSTACK_CHAPTER_ID` — ID главы (необязательно; если не задан, страница создаётся непосредственно в книге).
6. Для workflow оставить `GITHUB_TOKEN` встроенным секретом GitHub Actions. В `permissions` задаётся `issues: write`, поскольку workflow сохраняет ID созданной страницы в скрытый HTML-комментарий Issue.
7. Перевыпустить токен при подозрении на утечку; отозвать старый токен.

## Проверка результата

После конфигурации выполнить ручной workflow на тестовом Issue. В логах не должно быть значений токена; ожидается создание или обновление страницы BookStack. HTTP 401/403 обычно указывает на проблему токена/прав, HTTP 404 — на URL/ресурс, сетевой timeout — на доступность сервера из runner.

## Ссылки

- BookStack API documentation: https://demo.bookstackapp.com/api/docs
- GitHub encrypted secrets: https://docs.github.com/actions/security-guides/using-secrets-in-github-actions

## Метки

`bookstack-api`, `github-secrets`, `token`, `security`, `integration`
