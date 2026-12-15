$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$backendEnvPath = Join-Path $projectRoot 'backend/.env'
if (-not (Test-Path -LiteralPath $backendEnvPath)) {
    throw 'Create backend/.env from backend/.env.example before setting up the role.'
}

$settings = @{}
Get-Content -LiteralPath $backendEnvPath | ForEach-Object {
    if ($_ -match '^([A-Z_]+)=(.*)$') {
        $settings[$Matches[1]] = $Matches[2]
    }
}

if ($settings['DB_USER'] -ne 'goalong_runtime' -or $settings['DB_NAME'] -ne 'goalong_dev') {
    throw 'This development role setup targets only goalong_runtime on goalong_dev.'
}
if ($settings['DB_PASSWORD'] -notmatch '^[0-9a-f]{64}$') {
    throw 'DB_PASSWORD must be a generated 64-character hexadecimal secret.'
}

$dockerCommand = Get-Command docker -ErrorAction SilentlyContinue
if ($dockerCommand) {
    $dockerCli = $dockerCommand.Source
} else {
    $dockerCli = Join-Path $env:LOCALAPPDATA 'Programs/DockerDesktop/resources/bin/docker.exe'
}
if (-not (Test-Path -LiteralPath $dockerCli)) {
    throw 'Docker CLI not found.'
}

Push-Location $projectRoot
try {
    $existing = & $dockerCli compose --env-file database/.env exec -T db psql -U goalong_admin -d goalong_dev -Atqc "SELECT 1 FROM pg_roles WHERE rolname = 'goalong_runtime';"
    if ($LASTEXITCODE -ne 0) { throw 'Could not inspect the role.' }
    if ($existing -eq '1') {
        Write-Output 'goalong_runtime already exists; its password was not changed. Check backend readiness to verify credentials.'
        exit 0
    }

    $password = $settings['DB_PASSWORD']
    $sql = "CREATE ROLE goalong_runtime LOGIN PASSWORD '$password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION; GRANT CONNECT ON DATABASE goalong_dev TO goalong_runtime;"
    $sql | & $dockerCli compose --env-file database/.env exec -T db psql -U goalong_admin -d goalong_dev -v ON_ERROR_STOP=1
    if ($LASTEXITCODE -ne 0) { throw 'Role setup failed.' }
    Write-Output 'Created restricted development role; credential value withheld.'
} finally {
    Pop-Location
}
