param(
    [string]$VpsHost = $env:VPS_HOST,
    [string]$VpsUser = $env:VPS_USER,
    [string]$TargetDir = $env:VPS_TARGET_DIR,
    [int]$Port = $(if ($env:VPS_PORT) { [int]$env:VPS_PORT } else { 22 }),
    [string]$KeyPath = $env:VPS_SSH_KEY_PATH,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $repoRoot "deploy.env.local"

# Load defaults from gitignored deploy.env.local if present
if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#")) { continue }
        $idx = $trimmed.IndexOf("=")
        if ($idx -lt 1) { continue }
        $k = $trimmed.Substring(0, $idx).Trim()
        $v = $trimmed.Substring($idx + 1).Trim().Trim('"', "'")
        switch ($k) {
            "VPS_HOST"         { if (-not $VpsHost)   { $VpsHost = $v } }
            "VPS_USER"         { if (-not $VpsUser)   { $VpsUser = $v } }
            "VPS_TARGET_DIR"   { if (-not $TargetDir) { $TargetDir = $v } }
            "VPS_PORT"         { if (-not $PSBoundParameters.ContainsKey("Port") -and -not $env:VPS_PORT -and $v) { $Port = [int]$v } }
            "VPS_SSH_KEY_PATH" { if (-not $KeyPath)   { $KeyPath = $v } }
        }
    }
}

if (-not $VpsHost -or -not $VpsUser -or -not $TargetDir) {
    Write-Host "Missing VPS configuration." -ForegroundColor Red
    Write-Host ""
    Write-Host "Create a gitignored file 'deploy.env.local' in the repo root:"
    Write-Host "  VPS_HOST=your.vps.ip.or.domain"
    Write-Host "  VPS_USER=your_ssh_user"
    Write-Host "  VPS_TARGET_DIR=/var/www/rabbit-kingdom"
    Write-Host "  VPS_PORT=22"
    Write-Host "  # Optional if not using default ~/.ssh key:"
    Write-Host "  # VPS_SSH_KEY_PATH=C:\Users\you\.ssh\id_ed25519"
    Write-Host ""
    Write-Host "Or pass parameters directly:"
    Write-Host "  .\scripts\deploy.ps1 -VpsHost 1.2.3.4 -VpsUser root -TargetDir /var/www/rabbit-kingdom"
    exit 1
}

if ($TargetDir.Trim() -eq "/") {
    throw "Refusing to deploy to '/'."
}

Push-Location $repoRoot
$tmpArchive = Join-Path $env:TEMP ("rabbit-kingdom-dist-" + [guid]::NewGuid().ToString("N") + ".tar.gz")

try {
    if (-not $SkipBuild) {
        Write-Host "==> Building production bundle..." -ForegroundColor Cyan
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }
    }

    $distDir = Join-Path $repoRoot "dist"
    if (-not (Test-Path $distDir)) {
        throw "dist/ folder not found. Run without -SkipBuild first."
    }

    Write-Host "==> Packaging dist/..." -ForegroundColor Cyan
    tar -czf $tmpArchive -C $distDir .
    if ($LASTEXITCODE -ne 0) { throw "tar failed to package dist/." }

    $scpArgs = @("-P", "$Port")
    $sshArgs = @("-p", "$Port")
    if ($KeyPath) {
        $scpArgs += @("-i", $KeyPath)
        $sshArgs += @("-i", $KeyPath)
    }

    $remoteArchive = "/tmp/rabbit-kingdom-dist.tar.gz"
    $remoteTarget = "${VpsUser}@${VpsHost}"

    Write-Host "==> Uploading archive to ${remoteTarget}..." -ForegroundColor Cyan
    scp @scpArgs $tmpArchive "${remoteTarget}:${remoteArchive}"
    if ($LASTEXITCODE -ne 0) { throw "scp upload failed." }

    $safeTargetDir = $TargetDir.Replace("'", "'`"'`"'")
    $remoteLines = @(
        "set -eu"
        "TARGET='$safeTargetDir'"
        "STAGE=`$(mktemp -d /tmp/rabbit-kingdom-stage.XXXXXX)"
        "trap 'rm -rf ""`$STAGE"" $remoteArchive' EXIT"
        "tar -xzf $remoteArchive -C ""`$STAGE"""
        "mkdir -p ""`$TARGET"""
        "if command -v rsync >/dev/null 2>&1; then"
        "  rsync -a --delete ""`$STAGE/"" ""`$TARGET/"""
        "else"
        "  find ""`$TARGET"" -mindepth 1 -maxdepth 1 -exec rm -rf {} +"
        "  cp -a ""`$STAGE/."" ""`$TARGET/"""
        "fi"
    )
    $remoteScript = $remoteLines -join "`n"

    Write-Host "==> Extracting and syncing into ${TargetDir}..." -ForegroundColor Cyan
    ssh @sshArgs $remoteTarget $remoteScript
    if ($LASTEXITCODE -ne 0) { throw "Remote deploy failed." }

    Write-Host "==> Deploy complete!" -ForegroundColor Green
}
finally {
    if (Test-Path $tmpArchive) {
        Remove-Item $tmpArchive -Force -ErrorAction SilentlyContinue
    }
    Pop-Location
}
