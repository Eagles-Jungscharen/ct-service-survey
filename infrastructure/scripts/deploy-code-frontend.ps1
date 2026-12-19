<#
.SYNOPSIS
    Buildet und deployed den Frontend-Code in den Azure Storage Static Website Container.

.DESCRIPTION
    Das Script liest die Ziel-Ressourcen aus einer Infrastruktur-Output-Datei
    (standardmäßig infrastructure.local), buildet das Frontend und lädt die Dateien
    in den $web-Container des konfigurierten Storage Accounts.

.PARAMETER InfrastructureFile
    Pfad zur Infrastruktur-Output-Datei (JSON). Standard: infrastructure.local im Repository-Root.

.EXAMPLE
    ./deploy-code-frontend.ps1

.EXAMPLE
    ./deploy-code-frontend.ps1 -InfrastructureFile infrastructure.dev.local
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

function Invoke-AzCli {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$Arguments
    )

    $result = & az @Arguments 2>&1
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        $joinedArgs = $Arguments -join ' '
        throw "Azure CLI command failed (exit code $exitCode): az $joinedArgs`n$result"
    }

    return $result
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

Write-Info 'Validating Azure CLI and npm availability...'
if (-not (Get-Command -Name az -ErrorAction SilentlyContinue)) {
    throw 'Azure CLI (az) is not installed or not available in PATH.'
}
if (-not (Get-Command -Name npm -ErrorAction SilentlyContinue)) {
    throw 'npm is not installed or not available in PATH.'
}

Write-Info "Reading infrastructure output file: $infrastructurePath"
$infrastructureRaw = Get-Content -Path $infrastructurePath -Raw -Encoding utf8
$infrastructure = $infrastructureRaw | ConvertFrom-Json -Depth 20

$storageAccountName = $infrastructure.codeDeployment.frontend.storageAccountName
$websiteUrl = $infrastructure.codeDeployment.frontend.websiteUrl

if ([string]::IsNullOrWhiteSpace($storageAccountName)) {
    throw "Missing codeDeployment.frontend.storageAccountName in $infrastructurePath"
}

Write-Info 'Building frontend...'
Push-Location $repoRoot
try {
    Invoke-Tool -FilePath 'npm' -Arguments @('run', 'build:frontend')
}
finally {
    Pop-Location
}

$frontendDistPath = Join-Path -Path $repoRoot -ChildPath 'packages/frontend/dist'
if (-not (Test-Path -Path $frontendDistPath)) {
    throw "Frontend build output folder was not found: $frontendDistPath"
}

Write-Info "Uploading frontend build to storage account: $storageAccountName"
Invoke-AzCli -Arguments @(
    'storage',
    'blob',
    'upload-batch',
    '--account-name',
    $storageAccountName,
    '--destination',
    '$web',
    '--source',
    $frontendDistPath,
    '--auth-mode',
    'login',
    '--overwrite',
    '--only-show-errors'
) | Out-Null

Write-Success 'Frontend code deployment completed successfully.'
if (-not [string]::IsNullOrWhiteSpace($websiteUrl)) {
    Write-Success "Frontend URL: $websiteUrl"
}
