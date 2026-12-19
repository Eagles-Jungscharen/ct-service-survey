<#
.SYNOPSIS
    Buildet und deployed den Backend-Code in eine Azure Function App.

.DESCRIPTION
    Das Script liest die Ziel-Ressourcen aus einer Infrastruktur-Output-Datei
    (standardmäßig infrastructure.local), buildet das Backend und published es
    in die konfigurierte Azure Function App.

.PARAMETER InfrastructureFile
    Pfad zur Infrastruktur-Output-Datei (JSON). Standard: infrastructure.local im Repository-Root.

.EXAMPLE
    ./deploy-code-backend.ps1

.EXAMPLE
    ./deploy-code-backend.ps1 -InfrastructureFile infrastructure.dev.local
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$InfrastructureFile = 'infrastructure.local'
)

Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'

function Write-Info {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host $Message -ForegroundColor Green
}

function Invoke-Tool {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,
        [Parameter(Mandatory = $false)]
        [string[]]$Arguments = @()
    )

    & $FilePath @Arguments
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        $joinedArgs = $Arguments -join ' '
        throw "Command failed (exit code $exitCode): $FilePath $joinedArgs"
    }
}

# Ermittelt den Repository-Root relativ zum Skriptpfad.
$repoRoot = Split-Path -Path (Split-Path -Path $PSScriptRoot -Parent) -Parent

if ([System.IO.Path]::IsPathRooted($InfrastructureFile)) {
    $infrastructurePath = $InfrastructureFile
}
else {
    $infrastructurePath = Join-Path -Path $repoRoot -ChildPath $InfrastructureFile
}

if (-not (Test-Path -Path $infrastructurePath)) {
    throw "Infrastructure output file was not found: $infrastructurePath"
}

Write-Info 'Validating func and npm availability...'
if (-not (Get-Command -Name func -ErrorAction SilentlyContinue)) {
    throw 'Azure Functions Core Tools (func) is not installed or not available in PATH.'
}
if (-not (Get-Command -Name npm -ErrorAction SilentlyContinue)) {
    throw 'npm is not installed or not available in PATH.'
}

Write-Info "Reading infrastructure output file: $infrastructurePath"
$infrastructureRaw = Get-Content -Path $infrastructurePath -Raw -Encoding utf8
$infrastructure = $infrastructureRaw | ConvertFrom-Json -Depth 20

$functionAppName = $infrastructure.codeDeployment.backend.functionAppName
$functionAppUrl = $infrastructure.codeDeployment.backend.functionAppUrl

if ([string]::IsNullOrWhiteSpace($functionAppName)) {
    throw "Missing codeDeployment.backend.functionAppName in $infrastructurePath"
}

Write-Info 'Building backend...'
Push-Location $repoRoot
try {
    Invoke-Tool -FilePath 'npm' -Arguments @('run', 'build:backend')
}
finally {
    Pop-Location
}

$backendPath = Join-Path -Path $repoRoot -ChildPath 'packages/backend'
if (-not (Test-Path -Path $backendPath)) {
    throw "Backend folder was not found: $backendPath"
}

Write-Info "Publishing backend to Function App: $functionAppName"
Push-Location $backendPath
try {
    Invoke-Tool -FilePath 'func' -Arguments @('azure', 'functionapp', 'publish', $functionAppName)
}
finally {
    Pop-Location
}

Write-Success 'Backend code deployment completed successfully.'
if (-not [string]::IsNullOrWhiteSpace($functionAppUrl)) {
    Write-Success "Backend URL: $functionAppUrl"
}
