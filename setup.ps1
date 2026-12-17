$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker CLI не найден. Установите Docker Desktop и повторите запуск.'
}
docker compose version | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Не найден Docker Compose v2.' }

if (-not (Test-Path '.env')) {
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $keyBytes = New-Object byte[] 32
        $dbBytes = New-Object byte[] 24
        $rootBytes = New-Object byte[] 24
        $rng.GetBytes($keyBytes)
        $rng.GetBytes($dbBytes)
        $rng.GetBytes($rootBytes)
    } finally { $rng.Dispose() }

    $appKey = 'base64:' + [Convert]::ToBase64String($keyBytes)
    $dbPassword = [BitConverter]::ToString($dbBytes).Replace('-', '').ToLowerInvariant()
    $rootPassword = [BitConverter]::ToString($rootBytes).Replace('-', '').ToLowerInvariant()
    @"
APP_URL=http://localhost:6875
BOOKSTACK_PORT=6875
TZ=Europe/Moscow
PUID=1000
PGID=1000
APP_KEY=$appKey
DB_DATABASE=bookstackapp
DB_USERNAME=bookstack
DB_PASSWORD=$dbPassword
DB_ROOT_PASSWORD=$rootPassword
"@ | Set-Content -Encoding ascii '.env'
    Write-Host 'Создан .env со случайными секретами. Не добавляйте его в Git.'
} else {
    Write-Host '.env уже существует — он не перезаписывался.'
}

docker compose -f compose.yaml up -d
if ($LASTEXITCODE -ne 0) { throw 'Docker Compose завершился с ошибкой.' }
Write-Host ''
Write-Host 'BookStack: http://localhost:6875'
Write-Host 'Статус: docker compose -f compose.yaml ps'
Write-Host 'После первого входа немедленно смените пароль администратора.'
