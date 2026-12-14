<# : батник запускает PowerShell-часть этого же файла · батник осы файлдың PowerShell бөлігін іске қосады
@echo off
chcp 65001 >nul
title qala coffe - установка для автотестов
powershell -NoProfile -ExecutionPolicy Bypass -Command "$f='%~f0'; iex ((Get-Content -LiteralPath $f -Encoding UTF8) -join [char]10)"
echo.
pause
exit /b
#>
# Установщик для пар 14–17 (автотесты Playwright): проверяет Node.js, VS Code, Edge и проект qala-autotests
# с Playwright, показывает, чего нет, и ставит недостающее с официальных сайтов. Уже установленное не трогает,
# папку проекта с работой студента не перезаписывает. QA_SETUP_CHECK=1 — только проверка, без установки.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
$checkOnly = $env:QA_SETUP_CHECK -eq '1'
$site = 'https://digital-college-qa.github.io/qa-portal'
$docs = if ($env:QA_SETUP_DOCS) { $env:QA_SETUP_DOCS } else { [Environment]::GetFolderPath('MyDocuments') }  # QA_SETUP_DOCS — только для проверки установщика · QA_SETUP_NOCODE=1 — не открывать VS Code
$project = Join-Path $docs 'qala-autotests'
$temp = Join-Path $env:TEMP 'qala-setup'
New-Item -ItemType Directory -Force -Path $temp | Out-Null

function Say($text, $color = 'Gray') { Write-Host $text -ForegroundColor $color }
function Title($text) { Write-Host ''; Write-Host "=== $text ===" -ForegroundColor Cyan }
function RefreshPath {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
function Download($url, $file) {
  $curl = Join-Path $env:SystemRoot 'System32\curl.exe'
  if (Test-Path $curl) { & $curl -L --fail --progress-bar -o $file $url; if ($LASTEXITCODE -ne 0) { throw "download failed: $url" } }
  else { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $file }
}

# ---------- проверки ----------
function Find-Node {
  RefreshPath
  $cmd = Get-Command node.exe -ErrorAction SilentlyContinue
  $exe = if ($cmd) { $cmd.Source } elseif (Test-Path "$env:ProgramFiles\nodejs\node.exe") { "$env:ProgramFiles\nodejs\node.exe" } else { $null }
  if (-not $exe) { return $null }
  $v = (& $exe -v) -replace '^v', ''
  return [pscustomobject]@{ Exe = $exe; Version = $v; Major = [int]($v.Split('.')[0]) }
}
function Find-Code {
  $paths = @("$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe", "$env:ProgramFiles\Microsoft VS Code\Code.exe", "${env:ProgramFiles(x86)}\Microsoft VS Code\Code.exe")
  foreach ($p in $paths) { if (Test-Path $p) { return $p } }
  return $null
}
function Find-Edge {
  $paths = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
  foreach ($p in $paths) { if (Test-Path $p) { return $p } }
  return $null
}
function Find-Playwright { Test-Path (Join-Path $project 'node_modules\@playwright\test\package.json') }

function Show-Status {
  $script:node = Find-Node
  $script:code = Find-Code
  $script:edge = Find-Edge
  $script:hasProject = Test-Path (Join-Path $project 'package.json')
  $script:hasPlaywright = Find-Playwright
  $script:nodeOk = $node -and $node.Major -ge 20
  $rows = @(
    @('Node.js', $nodeOk, $(if ($node) { "версия $($node.Version)" + $(if (-not $nodeOk) { ' — старая, нужна 20 или новее' } else { '' }) } else { 'не найден · табылмады' })),
    @('VS Code', [bool]$code, $(if ($code) { 'установлен · орнатылған' } else { 'не найден · табылмады' })),
    @('Edge', [bool]$edge, $(if ($edge) { 'есть · бар' } else { 'не найден · табылмады' })),
    @('Проект qala-autotests', $hasProject, $(if ($hasProject) { $project } else { 'нет в «Документах» · «Құжаттарда» жоқ' })),
    @('Playwright', $hasPlaywright, $(if ($hasPlaywright) { 'установлен в проекте · жобада орнатылған' } else { 'не установлен · орнатылмаған' }))
  )
  foreach ($r in $rows) {
    $mark = if ($r[1]) { '[есть / бар] ' } else { '[НЕТ / ЖОҚ] ' }
    Write-Host ('  ' + $mark) -NoNewline -ForegroundColor $(if ($r[1]) { 'Green' } else { 'Red' })
    Write-Host ('{0,-22} {1}' -f $r[0], $r[2])
  }
  return @($rows | Where-Object { -not $_[1] } | ForEach-Object { $_[0] })
}

# ---------- установка ----------
function Install-Node {
  Title 'Node.js: скачиваю и ставлю · жүктеп, орнатып жатырмын'
  $lts = (Invoke-RestMethod -UseBasicParsing 'https://nodejs.org/dist/index.json') | Where-Object { $_.lts -and $_.files -contains 'win-x64-msi' } | Select-Object -First 1
  $msi = Join-Path $temp "node-$($lts.version)-x64.msi"
  Download "https://nodejs.org/dist/$($lts.version)/node-$($lts.version)-x64.msi" $msi
  Say 'Windows спросит «Разрешить этому приложению вносить изменения?» — нажми «Да».' Yellow
  Say 'Windows «Осы қолданбаға өзгерістер енгізуге рұқсат ету керек пе?» деп сұрайды — «Иә» бас.' Yellow
  $p = Start-Process msiexec.exe -ArgumentList @('/i', "`"$msi`"", '/passive', '/norestart') -Verb RunAs -Wait -PassThru
  if ($p.ExitCode -notin 0, 3010) { throw "Node.js installer exit code $($p.ExitCode)" }
  RefreshPath
}
function Install-Code {
  Title 'VS Code: скачиваю и ставлю · жүктеп, орнатып жатырмын'
  $exe = Join-Path $temp 'VSCodeUserSetup-x64.exe'
  Download 'https://update.code.visualstudio.com/latest/win32-x64-user/stable' $exe
  $p = Start-Process $exe -ArgumentList @('/VERYSILENT', '/NORESTART', '/MERGETASKS=!runcode') -Wait -PassThru
  if ($p.ExitCode -ne 0) { throw "VS Code installer exit code $($p.ExitCode)" }
}
function Install-Project {
  Title 'Проект qala-autotests: скачиваю в «Документы» · «Құжаттарға» жүктеп жатырмын'
  $zip = Join-Path $temp 'qala-autotests.zip'
  Download "$site/files/qala-autotests.zip" $zip
  Expand-Archive -Path $zip -DestinationPath $docs
  Say "  Папка · Бума: $project" Green
}
function Install-Playwright {
  Title 'Playwright: npm install в проекте · жобада npm install'
  $npm = Join-Path (Split-Path $node.Exe) 'npm.cmd'
  Push-Location $project
  try { & $npm install --no-fund --no-audit; if ($LASTEXITCODE -ne 0) { throw 'npm install failed' } } finally { Pop-Location }
}
function Fix-ScriptPolicy {
  # В терминале VS Code команда npm без этого падает с ошибкой «выполнение сценариев отключено» (пара 14, шаг 1.5).
  $policy = Get-ExecutionPolicy -Scope CurrentUser
  if ($policy -in 'Undefined', 'Restricted', 'AllSigned') {
    Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
    Say '  Терминал VS Code: разрешён запуск npm (RemoteSigned для текущего пользователя).' Green
  }
}

function Update-Tests {
  # Папка проекта уже была (скачана раньше): добавляем новые файлы и обновляем тесты, которые студент не менял.
  # Тест считается неизменённым, если он совпадает с новой версией без блока «Что делает тест — простыми словами».
  $zip = Join-Path $temp 'qala-autotests-new.zip'
  $kit = Join-Path $temp 'kit'
  if (Test-Path $kit) { Remove-Item -Recurse -Force $kit }
  Download "$site/files/qala-autotests.zip" $zip
  Expand-Archive -Path $zip -DestinationPath $kit
  $root = Join-Path $kit 'qala-autotests'
  $utf8 = New-Object Text.UTF8Encoding($false)
  $norm = { param($t) ($t -replace "`r`n", "`n").TrimEnd() }
  $added = 0; $updated = 0
  foreach ($file in Get-ChildItem -Path $root -Recurse -File) {
    $rel = $file.FullName.Substring($root.Length + 1)
    $target = Join-Path $project $rel
    if (-not (Test-Path $target)) {
      New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
      Copy-Item $file.FullName $target; $added++; continue
    }
    if ($rel -notmatch '^tests\\v\d\d\.spec\.js$') { continue }
    $new = [IO.File]::ReadAllText($file.FullName, $utf8)
    $old = [IO.File]::ReadAllText($target, $utf8)
    if ((& $norm $old) -eq (& $norm $new)) { continue }
    $plain = [regex]::Replace(($new -replace "`r`n", "`n"), "(?s)\n//\n// Что делает тест — простыми словами:.*?\n// Тест құлайды[^\n]*\n\n", "`n")
    if ((& $norm $old) -eq (& $norm $plain)) { Copy-Item $file.FullName $target -Force; $updated++ }
  }
  if ($added -or $updated) { Say "  Проект обновлён · Жоба жаңартылды: новых файлов $added, тестов $updated" Green }
}
function Open-Project {
  $exe = Find-Code
  if ($exe -and $env:QA_SETUP_NOCODE -ne '1') { Start-Process -FilePath $exe -ArgumentList "`"$project`"" }
}

# ---------- ход работы ----------
Clear-Host
Say 'qala coffe · установка программ для автотестов (пары 14–17)' Cyan
Say 'qala coffe · автотесттерге арналған бағдарламаларды орнату (14–17-сабақтар)' Cyan
Title 'Проверяю, что уже есть на компьютере · Компьютерде не бар екенін тексеремін'
$hadProject = Test-Path (Join-Path $project 'package.json')
$missing = Show-Status
$failed = @()
function Step($name, [scriptblock]$job) {
  try { & $job } catch { $script:failed += $name; Say "  Не получилось · Болмады: $name — $($_.Exception.Message)" Red }
}

Write-Host ''
if ($missing.Count) {
  Say ('Не хватает · Жетіспейді: ' + ($missing -join ', ')) Yellow
  if ($checkOnly) { Say 'Режим проверки: ничего не устанавливаю.' Gray; return }
  if (-not $edge) { Say 'Edge нет — его этот установщик не ставит. Скажи ментору. · Edge жоқ — ментордан көмек сұра.' Red }
  Say 'Через 5 секунд начну установку. Чтобы отменить — закрой это окно.' Yellow
  Say '5 секундтан кейін орнатуды бастаймын. Тоқтату үшін — бұл терезені жап.' Yellow
  Start-Sleep -Seconds 5
  if (-not $nodeOk) { Step 'Node.js' { Install-Node }; $node = Find-Node }
  if (-not $code) { Step 'VS Code' { Install-Code } }
  if (-not $hasProject) { Step 'Проект qala-autotests' { Install-Project } }
} else {
  Say 'Всё уже установлено · Бәрі орнатылған.' Green
  if ($checkOnly) { return }
}
if ($hadProject) { Step 'Обновление проекта' { Update-Tests } }
if ((Test-Path (Join-Path $project 'package.json')) -and -not (Find-Playwright)) {
  if ($node) { Step 'Playwright' { Install-Playwright } } else { $failed += 'Playwright' }
}
Step 'Политика скриптов' { Fix-ScriptPolicy }

if ($missing.Count) { Title 'Итог · Қорытынды'; $missing = Show-Status }
if ($missing.Count -eq 0 -and $edge) {
  Title 'Пробный автотест: открываю магазин в Edge · Сынақ автотест: дүкенді Edge-те ашамын'
  $npx = Join-Path (Split-Path $node.Exe) 'npx.cmd'
  Push-Location $project
  try { & $npx playwright test 00 } finally { Pop-Location }
  $ok = $LASTEXITCODE -eq 0
  Write-Host ''
  Say "Проект лежит здесь · Жоба осында: $project" Cyan
  Say '  Проводник (Win+E) → Документы → qala-autotests · Өткізгіш (Win+E) → Документы (Құжаттар) → qala-autotests' Cyan
  if ($ok) {
    Say 'Готово! Всё установлено и пробный тест прошёл (1 passed). Открываю проект в VS Code.' Green
    Say 'Дайын! Бәрі орнатылды, сынақ тест өтті (1 passed). Жобаны VS Code-та ашамын.' Green
    Open-Project
  } else {
    Say 'Программы установлены, но пробный тест не прошёл. Проверь интернет и покажи это окно ментору.' Yellow
    Say 'Бағдарламалар орнатылды, бірақ сынақ тест өтпеді. Интернетті тексеріп, бұл терезені менторға көрсет.' Yellow
  }
} else {
  Say ('Не установилось · Орнатылмады: ' + ((@($missing) + @($failed) | Where-Object { $_ } | Select-Object -Unique) -join ', ')) Red
  Say 'Сделай скриншот этого окна (Win+Shift+S) и покажи ментору.' Yellow
  Say 'Осы терезенің скриншотын (Win+Shift+S) жасап, менторға көрсет.' Yellow
}
