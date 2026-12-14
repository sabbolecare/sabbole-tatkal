# SABBOLE GitHub Release Publisher
$ErrorActionPreference = "Stop"

$owner = "sabbolecare"
$repo = "sabbole-tatkal"
$version = node -p "require('./package.json').version"
$tag = "v$version"
$releaseName = "SABBOLE $tag"

Write-Host "`n=== SABBOLE RELEASE $tag ===" -ForegroundColor Cyan

if ([string]::IsNullOrWhiteSpace($env:GH_TOKEN)) {
    $env:GH_TOKEN = Read-Host "Enter GitHub Token"
}

$headers = @{
    Authorization = "Bearer $env:GH_TOKEN"
    Accept = "application/vnd.github+json"
    "X-GitHub-Api-Version" = "2022-11-28"
}

$dist = Join-Path $PWD "dist"
$exe = Join-Path $dist "SABBOLE-Setup-$version.exe"
$blockmap = "$exe.blockmap"
$yml = Join-Path $dist "latest.yml"

foreach ($file in @($exe, $blockmap, $yml)) {
    if (!(Test-Path $file)) {
        throw "Required release file missing: $file"
    }
}

Write-Host "Creating installer build..." -ForegroundColor Yellow
npm.cmd run build

if ($LASTEXITCODE -ne 0) {
    throw "Build failed."
}

# Verify all build outputs again
foreach ($file in @($exe, $blockmap, $yml)) {
    if (!(Test-Path $file)) {
        throw "Release file missing after build: $file"
    }
}

# Find existing release for this tag
$releases = Invoke-RestMethod `
    -Uri "https://api.github.com/repos/$owner/$repo/releases?per_page=100" `
    -Headers $headers

$release = $releases | Where-Object {
    $_.tag_name -eq $tag
} | Select-Object -First 1

if ($release -and !$release.draft) {
    throw "This version is already published. Increase package.json version."
}

if (!$release) {
    $body = @{
        tag_name = $tag
        target_commitish = "master"
        name = $releaseName
        draft = $true
        prerelease = $false
    } | ConvertTo-Json

    $release = Invoke-RestMethod `
        -Method Post `
        -Uri "https://api.github.com/repos/$owner/$repo/releases" `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $body
}

# Update title and tag
$body = @{
    name = $releaseName
    tag_name = $tag
    draft = $true
} | ConvertTo-Json

$release = Invoke-RestMethod `
    -Method Patch `
    -Uri "https://api.github.com/repos/$owner/$repo/releases/$($release.id)" `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $body

# Upload or replace each asset
$files = @($exe, $blockmap, $yml)

foreach ($file in $files) {
    $name = Split-Path $file -Leaf

    $existing = Invoke-RestMethod `
        -Uri "https://api.github.com/repos/$owner/$repo/releases/$($release.id)/assets" `
        -Headers $headers

    $old = $existing | Where-Object { $_.name -eq $name }

    foreach ($asset in $old) {
        Invoke-RestMethod `
            -Method Delete `
            -Uri "https://api.github.com/repos/$owner/$repo/releases/assets/$($asset.id)" `
            -Headers $headers
    }

    Write-Host "Uploading $name ..." -ForegroundColor Yellow

    $contentType = if ($name.EndsWith(".yml")) {
        "text/yaml"
    } else {
        "application/octet-stream"
    }

    $upload = Invoke-RestMethod `
        -Method Post `
        -Uri "https://uploads.github.com/repos/$owner/$repo/releases/$($release.id)/assets?name=$name" `
        -Headers $headers `
        -ContentType $contentType `
        -InFile $file

    Write-Host "Uploaded: $($upload.name)" -ForegroundColor Green
}

# Verify assets before publishing
$check = Invoke-RestMethod `
    -Uri "https://api.github.com/repos/$owner/$repo/releases/$($release.id)" `
    -Headers $headers

$required = @(
    "SABBOLE-Setup-$version.exe",
    "SABBOLE-Setup-$version.exe.blockmap",
    "latest.yml"
)

foreach ($name in $required) {
    if ($name -notin $check.assets.name) {
        throw "Required asset missing: $name"
    }
}

# Publish
$body = '{"draft":false}'

$published = Invoke-RestMethod `
    -Method Patch `
    -Uri "https://api.github.com/repos/$owner/$repo/releases/$($release.id)" `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $body

Write-Host "`n================================" -ForegroundColor Green
Write-Host "SABBOLE RELEASE PUBLISHED!" -ForegroundColor Green
Write-Host "Version: $($published.name)"
Write-Host "Tag: $($published.tag_name)"
Write-Host "Draft: $($published.draft)"
Write-Host "URL: $($published.html_url)"
Write-Host "================================" -ForegroundColor Green