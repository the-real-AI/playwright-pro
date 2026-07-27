# run_tests.ps1
# PowerShell скрипт для локального стресс-тестирования тестов Playwright.
# Позволяет запустить указанный тест несколько раз подряд для проверки на flakiness.

param (
    [string]$TestPath = "",
    [int]$RepeatCount = 10,
    [int]$Workers = 4,
    [bool]$Headed = $false
)

Write-Host "=== Playwright Pro: Stress Testing Tool ===" -ForegroundColor Cyan

# Проверка наличия node_modules
if (-not (Test-Path -Path "node_modules")) {
    Write-Warning "node_modules не найдены. Пожалуйста, выполните 'npm install' перед запуском тестов."
    Exit 1
}

# Формирование аргументов команды
$cmdArgs = @("playwright", "test")

if ($TestPath -ne "") {
    $cmdArgs += $TestPath
}

$cmdArgs += "--repeat-each=$RepeatCount"
$cmdArgs += "--workers=$Workers"

if ($Headed) {
    $cmdArgs += "--headed"
} else {
    $cmdArgs += "--headed=false"
}

Write-Host "Запуск тестов с параметрами:" -ForegroundColor Yellow
Write-Host "  Файл: $TestPath"
Write-Host "  Повторений каждого: $RepeatCount"
Write-Host "  Потоков (Workers): $Workers"
Write-Host "  Режим отображения браузера: $(if ($Headed) { 'Headed' } else { 'Headless' })"
Write-Host "----------------------------------------"

# Запуск npx
$processInfo = New-Object System.Diagnostics.ProcessStartInfo
$processInfo.FileName = "npx.cmd"
$processInfo.Arguments = $cmdArgs -join " "
$processInfo.UseShellExecute = $false
$processInfo.RedirectStandardOutput = $false
$processInfo.RedirectStandardError = $false

$process = [System.Diagnostics.Process]::Start($processInfo)
$process.WaitForExit()

$exitCode = $process.ExitCode

Write-Host "----------------------------------------"
if ($exitCode -eq 0) {
    Write-Host "✅ Все тесты успешно прошли стресс-тест ($RepeatCount повторений)!" -ForegroundColor Green
} else {
    Write-Host "❌ Стресс-тест провален! Некоторые запуски завершились сбоем." -ForegroundColor Red
    Write-Host "Вы можете открыть отчет командой: npx playwright show-report" -ForegroundColor Yellow
}

Exit $exitCode
