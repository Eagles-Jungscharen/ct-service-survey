# Deployment Scripts

Dieses Verzeichnis wird PowerShell-Scripts für Deployment-Prozesse enthalten.

## Verfügbare Scripts

- `deploy.ps1` - Deploy Infrastructure (Bicep), schreibt infrastructure.local
- `deploy-code-frontend.ps1` - Build + Deploy Frontend-Code in den Static-Website-Storage
- `deploy-code-backend.ps1` - Build + Deploy Backend-Code in die Azure Function App
- `setup-custom-domains.ps1` - Optional: Custom Domain Setup

## Verwendung

```powershell
# Frontend deployen
./deploy-code-frontend.ps1

# Backend deployen
./deploy-code-backend.ps1

# Optional mit umgebungsspezifischer Infrastrukturdatei
./deploy-code-frontend.ps1 -InfrastructureFile infrastructure.dev.local
./deploy-code-backend.ps1 -InfrastructureFile infrastructure.dev.local
```
