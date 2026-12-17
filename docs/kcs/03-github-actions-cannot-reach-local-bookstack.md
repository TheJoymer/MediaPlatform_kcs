# GitHub Actions не может подключиться к локальному BookStack

**Область:** Администрирование и DevOps / GitHub Actions / BookStack  
**Статус:** проверяемое архитектурное ограничение, а не дефект приложения  
**Ключевые слова:** `github-actions`, `bookstack`, `localhost`, `network`, `runner`

## Проблема

Workflow завершается сетевой ошибкой при обращении к `BOOKSTACK_URL`, если в секрете задан `http://localhost:6875` или адрес локальной машины разработчика.

## Среда

- Репозиторий: MediaPlatform или отдельный репозиторий интеграции.
- CI runner: GitHub-hosted `ubuntu-latest`.
- BookStack: Docker Compose на рабочей станции или в частной сети.

## Причина

Команда `localhost` на GitHub-hosted runner обозначает сам виртуальный компьютер runner, а не компьютер разработчика и не локальный Docker-хост. Поэтому облачный runner не имеет маршрута к частному адресу BookStack.

## Решение

Выберите один из двух безопасных вариантов:

1. Разместить BookStack на сервере с публичным HTTPS URL, ограничить доступ межсетевым экраном/allowlist по возможности и использовать отдельного API-пользователя с минимально необходимыми правами.
2. Развернуть self-hosted GitHub Actions runner в той же доверенной сети, где доступен BookStack, и изменить `runs-on` на метку такого runner. Не размещать self-hosted runner на публично доступной машине без изоляции и контроля запускаемых workflow.

В `BOOKSTACK_URL` указывать базовый адрес BookStack без `/api`, например `https://kb.example.org`. Не использовать `localhost` для GitHub-hosted runner. Не публиковать API Token в логах или исходном коде.

## Проверка результата

С того же runner, который выполняет workflow, проверить доступность `BOOKSTACK_URL` по HTTPS, затем запустить запрос с API-токеном (не печатая токен). Успешный доступ к веб-странице без API-прав ещё не подтверждает возможность создавать страницы.

## Связанные материалы

- GitHub: https://docs.github.com/actions/using-github-hosted-runners/about-github-hosted-runners
- BookStack API: https://demo.bookstackapp.com/api/docs

## Метки

`github-actions`, `bookstack`, `network`, `localhost`, `security`
