# Практическая работа № 7 — KCS для MediaPlatform

Решение для варианта № 6 методички: **создание коллекции инструкций по развёртыванию и конфигурации серверной инфраструктуры**.

## Состав комплекта

- `compose.yaml`, `setup.sh`, `setup.ps1`, `.env.example` — развёртывание BookStack и MariaDB.
- `.github/ISSUE_TEMPLATE/` — единый шаблон инцидента/знания KCS.
- `.github/workflows/kcs-bookstack-sync.yml` — синхронизация GitHub Issues с BookStack по событиям `opened`, `edited`, `closed`.
- `scripts/` — клиент BookStack API, Markdown→HTML через `marked`, очистка HTML, первичное наполнение базы и синхронизация Issue.
- `docs/kcs/` — стартовая коллекция статей знаний MediaPlatform.
- `docs/diagrams/*.drawio` — редактируемые схемы Draw.io; SVG-файлы рядом — иллюстрации для отчёта.
- `REPORT_PR7.docx` и `INSTRUCTION_PR7.docx` — итоговый отчёт и отдельная пошаговая инструкция.

## Быстрый запуск BookStack

Требуется Docker Desktop / Docker Engine и Docker Compose v2.

**Windows (PowerShell):**

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup.ps1
```

**Linux/macOS:**

```bash
chmod +x setup.sh
./setup.sh
```

Откройте `http://localhost:6875`. При первом входе обязательно смените исходный пароль администратора. Конкретный HTTPS URL для удалённого CI задаётся отдельно и не должен быть `localhost`.

## Первичное наполнение базы знаний

1. Создайте API-пользователя BookStack и токен. У пользователя должна быть включена возможность доступа к System API и права на создание/редактирование страниц в целевой книге/главе.
2. В PowerShell задайте переменные текущего сеанса:

```powershell
$env:BOOKSTACK_URL = 'http://localhost:6875'
$env:BOOKSTACK_API_ID = 'ВАШ_TOKEN_ID'
$env:BOOKSTACK_API_SECRET = 'ВАШ_TOKEN_SECRET'
```

3. В Linux/macOS:

```bash
export BOOKSTACK_URL='http://localhost:6875'
export BOOKSTACK_API_ID='ВАШ_TOKEN_ID'
export BOOKSTACK_API_SECRET='ВАШ_TOKEN_SECRET'
```

4. Установите Node.js 22 LTS или совместимую актуальную LTS-версию, затем выполните:

```bash
npm install --no-audit --no-fund
npm run seed
```

Скрипт создаёт или повторно использует книгу `MediaPlatform — Администрирование и DevOps`, главу `Развёртывание и конфигурация инфраструктуры` и публикует Markdown-статьи из `docs/kcs/`. ID создаваемой структуры сохраняются в `.local-bookstack-ids.json` (этот файл исключён из Git).

## GitHub Actions

Workflow в `.github/workflows/kcs-bookstack-sync.yml` работает с тремя событиями Issues: `opened`, `edited`, `closed`. Он:

1. получает заголовок и Markdown-тело Issue;
2. преобразует Markdown библиотекой `marked`;
3. очищает HTML через `sanitize-html`;
4. создаёт страницу BookStack через `POST /api/pages` или обновляет страницу через `PUT /api/pages/{id}`;
5. сохраняет ID страницы в скрытом HTML-комментарии Issue, чтобы последующие события обновляли ту же статью.

Добавьте в Settings → Secrets and variables → Actions следующие **Repository secrets**:

| Secret | Значение |
|---|---|
| `BOOKSTACK_URL` | Базовый URL BookStack (HTTPS, без `/api`) |
| `BOOKSTACK_API_ID` | Token ID API-пользователя BookStack |
| `BOOKSTACK_API_SECRET` | Token Secret API-пользователя BookStack |
| `BOOKSTACK_BOOK_ID` | ID целевой книги BookStack |
| `BOOKSTACK_CHAPTER_ID` | ID целевой главы (необязательно) |

`GITHUB_TOKEN` выдаётся автоматически GitHub Actions; workflow получает `issues: write`, поскольку добавляет служебный маркер в тело Issue. Не создавайте `GITHUB_TOKEN` вручную и не помещайте токены в файлы репозитория.

### Сеть — важное ограничение

GitHub-hosted runner не может обратиться к `http://localhost:6875` на компьютере разработчика. Используйте один из вариантов:

- BookStack на сервере, доступном runner по HTTPS; ограничьте сетевой доступ и защитите API токен;
- self-hosted GitHub Actions runner в той же доверенной сети, что и BookStack; в этом случае измените `runs-on` в workflow на метку своего runner.

Не публикуйте MariaDB, не открывайте BookStack без HTTPS и не используйте временный туннель как production-решение.

## Проверка

```bash
npm install --no-audit --no-fund
npm test
```

Проверка API-интеграции требует действующего BookStack, токена и сетевого доступа. После настройки создайте тестовый Issue с шаблоном `KCS — инфраструктура MediaPlatform`, проверьте создание страницы, затем измените Issue и закройте его — должны обновиться одна и та же страница и статус статьи.

## Ограничения текущей поставки

Конфигурации и исходные файлы подготовлены. В среде подготовки отсутствует Docker Engine, а также нет доступа к учётной записи пользователя в GitHub и экземпляру BookStack. Поэтому фактический запуск контейнеров, создание токена, настройка Repository secrets и прохождение удалённого workflow не заявляются как выполненные. Их проверка вынесена в инструкцию. Локальные статические/unit-проверки описаны в отчёте.
