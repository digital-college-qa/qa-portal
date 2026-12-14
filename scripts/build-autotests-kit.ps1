# Собирает files/qala-autotests.zip из папки autotests-kit (пара 14).
# Запуск из папки site: powershell -ExecutionPolicy Bypass -File scripts/build-autotests-kit.ps1
$ErrorActionPreference = 'Stop'
$site = Split-Path $PSScriptRoot -Parent
$stage = Join-Path ([IO.Path]::GetTempPath()) ('qala-kit-' + [Guid]::NewGuid())
$folder = Join-Path $stage 'qala-autotests'
New-Item -ItemType Directory -Force $folder | Out-Null
Copy-Item (Join-Path $site 'autotests-kit\*') $folder -Recurse -Force
$zip = Join-Path $site 'files\qala-autotests.zip'
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path $folder -DestinationPath $zip
Remove-Item $stage -Recurse -Force
Write-Output "Built $zip"
