param(
  [switch]$Pull,
  [switch]$Push,
  [string]$Message = "chore(data): sync game data & concept art"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dataRepo = Join-Path $root "MLW-GameData"

$files = @(
  "MLW-Unity\Assets\MLW\Resources\VillageItems.json",
  "MLW-Unity\Assets\MLW\Resources\VillageRecipes.json",
  "MLW-Unity\Assets\MLW\Resources\VillageOutfits.json",
  "MLW-Unity\Assets\MLW\Resources\VillageNpcs.json",
  "MLW-Unity\Assets\MLW\Resources\VillageAnimals.json",
  "MLW-Unity\Assets\MLW\Resources\VillageStories.json",
  "MLW-Unity\Assets\MLW\Resources\VillageBosses.json",
  "MLW-Unity\Assets\MLW\Resources\VillageRegions.json",
  "MLW-Unity\Assets\MLW\Resources\VillageReactions.json",
  "MLW-Unity\Assets\MLW\Data\AssetManifest.json",
  "MLW-managerAsset\data\studio-meta.json"
)

if (-not $Pull -and -not $Push) {
  Write-Host "Dung: .\sync-data.ps1 -Pull   (keo data tu GitHub Private ve Unity local)"
  Write-Host "  or: .\sync-data.ps1 -Push   (day data tu Unity local len GitHub Private)"
  exit 0
}

if ($Pull) {
  Push-Location $dataRepo
  git pull --rebase origin main
  Pop-Location
  foreach ($rel in $files) {
    $src = Join-Path $dataRepo $rel
    $dst = Join-Path $root $rel
    if (Test-Path $src) {
      New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dst) | Out-Null
      Copy-Item -Force $src $dst
    }
  }
  $srcArt = Join-Path $dataRepo "MLW-managerAsset\concept-art"
  $dstArt = Join-Path $root "MLW-managerAsset\concept-art"
  if (Test-Path $srcArt) {
    New-Item -ItemType Directory -Force -Path $dstArt | Out-Null
    Copy-Item -Recurse -Force "$srcArt\*" $dstArt -ErrorAction SilentlyContinue
  }
  Write-Host "Da dong bo data + concept art tu MLW-GameData ve MLW-Unity!" -ForegroundColor Green
}

if ($Push) {
  foreach ($rel in $files) {
    $src = Join-Path $root $rel
    $dst = Join-Path $dataRepo $rel
    if (Test-Path $src) {
      New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dst) | Out-Null
      Copy-Item -Force $src $dst
    }
  }
  $srcArt = Join-Path $root "MLW-managerAsset\concept-art"
  $dstArt = Join-Path $dataRepo "MLW-managerAsset\concept-art"
  if (Test-Path $srcArt) {
    New-Item -ItemType Directory -Force -Path $dstArt | Out-Null
    Copy-Item -Recurse -Force "$srcArt\*" $dstArt -ErrorAction SilentlyContinue
  }
  Push-Location $dataRepo
  git add .
  $changes = git status --porcelain
  if ($changes) {
    git commit -m $Message
    git push origin main
    Write-Host "Da day data + concept art len bugkodc/MLW-GameData!" -ForegroundColor Green
  } else {
    Write-Host "Khong co thay doi moi de push." -ForegroundColor Yellow
  }
  Pop-Location
}
