param(
    [int]$ParentPid
)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

[System.Windows.Forms.Application]::EnableVisualStyles()

$startTime = Get-Date

$form = New-Object System.Windows.Forms.Form
$form.Text = 'SABBOLE Installation'
$form.Size = New-Object System.Drawing.Size(425, 425)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'None'
$form.BackColor = [System.Drawing.ColorTranslator]::FromHtml('#101722')
$form.ForeColor = [System.Drawing.Color]::White
$form.TopMost = $true
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.ShowInTaskbar = $true

$header = New-Object System.Windows.Forms.Panel
$header.Location = New-Object System.Drawing.Point(15, 15)
$header.Size = New-Object System.Drawing.Size(395, 35)
$form.Controls.Add($header)

$brand = New-Object System.Windows.Forms.Label
$brand.Text = 'SABBOLE UPDATE'
$brand.Location = New-Object System.Drawing.Point(5, 8)
$brand.Size = New-Object System.Drawing.Size(250, 22)
$brand.Font = New-Object System.Drawing.Font('Segoe UI', 11, [System.Drawing.FontStyle]::Bold)
$brand.ForeColor = [System.Drawing.Color]::White
$header.Controls.Add($brand)

$iconRoot = Join-Path $PSScriptRoot 'icons'

if (-not (Test-Path -LiteralPath $iconRoot)) {
    $iconRoot = Join-Path (Split-Path -Parent $PSScriptRoot) 'icons'
}

$iconPath = Join-Path $iconRoot 'sabbole.ico'

$appIcon = New-Object System.Drawing.Icon($iconPath)
$form.Icon = $appIcon

$pngPath = Join-Path $iconRoot 'sabbole.png'

$logo = New-Object System.Windows.Forms.PictureBox
$logo.Location = New-Object System.Drawing.Point(165, 70)
$logo.Size = New-Object System.Drawing.Size(95, 95)
$logo.SizeMode = 'Zoom'
$logo.BackColor = [System.Drawing.Color]::Transparent
$logo.Image = [System.Drawing.Image]::FromFile($pngPath)
$form.Controls.Add($logo)

$title = New-Object System.Windows.Forms.Label
$title.Text = 'SABBOLE Installation...'
$title.Location = New-Object System.Drawing.Point(25, 165)
$title.Size = New-Object System.Drawing.Size(375, 40)
$title.TextAlign = 'MiddleCenter'
$title.Font = New-Object System.Drawing.Font('Segoe UI', 19, [System.Drawing.FontStyle]::Bold)
$form.Controls.Add($title)

$description = New-Object System.Windows.Forms.Label
$description.Text = 'Please wait while the latest version is being installed.'
$description.Location = New-Object System.Drawing.Point(35, 215)
$description.Size = New-Object System.Drawing.Size(355, 45)
$description.TextAlign = 'MiddleCenter'
$description.Font = New-Object System.Drawing.Font('Segoe UI', 10)
$description.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#aeb5c5')
$form.Controls.Add($description)

$status = New-Object System.Windows.Forms.Label
$status.Text = 'Installing SABBOLE. Please wait...'
$status.Location = New-Object System.Drawing.Point(25, 285)
$status.Size = New-Object System.Drawing.Size(375, 30)
$status.TextAlign = 'MiddleCenter'
$status.Font = New-Object System.Drawing.Font('Segoe UI', 9)
$status.ForeColor = [System.Drawing.ColorTranslator]::FromHtml('#aeb5c5')
$form.Controls.Add($status)

$progress = New-Object System.Windows.Forms.ProgressBar
$progress.Location = New-Object System.Drawing.Point(35, 330)
$progress.Size = New-Object System.Drawing.Size(355, 8)
$progress.Style = 'Marquee'
$progress.MarqueeAnimationSpeed = 30
$form.Controls.Add($progress)

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 500

$script:parentExited = $false

$timer.Add_Tick({
    if (-not $script:parentExited) {
        $oldProcess = Get-Process -Id $ParentPid -ErrorAction SilentlyContinue

        if (-not $oldProcess) {
            $script:parentExited = $true
        }
    }
    else {
        $newApp = Get-Process -Name 'SABBOLE' -ErrorAction SilentlyContinue |
            Where-Object { $_.StartTime -gt $startTime } |
            Select-Object -First 1

        if ($newApp) {
            $timer.Stop()
            $status.Text = 'Installation completed. Starting SABBOLE...'
            $form.Refresh()
            Start-Sleep -Milliseconds 700
            $form.Close()
            return
        }
    }

    if (((Get-Date) - $startTime).TotalMinutes -ge 30) {
        $timer.Stop()
        $form.Close()
    }
})

$form.Add_Shown({
    $form.Activate()
    $timer.Start()
})

$form.Add_FormClosed({
    $timer.Stop()
    $timer.Dispose()
})

[void]$form.ShowDialog()
