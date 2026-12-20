Add-Type -AssemblyName System.Drawing

$photoPath = Join-Path $PSScriptRoot "web\assets\station-train.jpg"
$outputPath = Join-Path $PSScriptRoot "Fog-Mode-YouTube-Thumbnail.jpg"
$width = 1280
$height = 720
$bitmap = [System.Drawing.Bitmap]::new($width, $height)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$photo = [System.Drawing.Image]::FromFile($photoPath)
$scale = [Math]::Max($width / $photo.Width, $height / $photo.Height)
$cropWidth = [int]($width / $scale)
$cropHeight = [int]($height / $scale)
$cropX = [int](($photo.Width - $cropWidth) / 2)
$cropY = [int](($photo.Height - $cropHeight) / 2)
$graphics.DrawImage($photo, [System.Drawing.Rectangle]::new(0, 0, $width, $height), [System.Drawing.Rectangle]::new($cropX, $cropY, $cropWidth, $cropHeight), [System.Drawing.GraphicsUnit]::Pixel)
$photo.Dispose()

$veil = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(72, 7, 24, 41))
$graphics.FillRectangle($veil, 0, 0, $width, $height)
$veil.Dispose()
$panelBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.Rectangle]::new(0, 0, 900, $height),
    [System.Drawing.Color]::FromArgb(245, 5, 24, 40),
    [System.Drawing.Color]::FromArgb(145, 5, 24, 40),
    [System.Drawing.Drawing2D.LinearGradientMode]::Horizontal
)
$graphics.FillRectangle($panelBrush, 0, 0, 900, $height)
$panelBrush.Dispose()

$accent = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 103, 209, 205))
$graphics.FillRectangle($accent, 76, 93, 72, 6)
$accent.Dispose()

$white = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$mint = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 170, 235, 225))
$muted = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(235, 226, 239, 247))
$titleFont = [System.Drawing.Font]::new("Arial", 88, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$subFont = [System.Drawing.Font]::new("Arial", 31, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$bodyFont = [System.Drawing.Font]::new("Arial", 22, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$labelFont = [System.Drawing.Font]::new("Arial", 18, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$graphics.DrawString("FOG MODE", $titleFont, $white, 72, 126)
$graphics.DrawString("Rail connections,", $subFont, $mint, 78, 250)
$graphics.DrawString("made clearer.", $subFont, $white, 78, 292)
$graphics.DrawString("Plan your transfer through winter delays.", $bodyFont, $muted, 80, 356)

$pill = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(218, 8, 34, 51))
$graphics.FillRectangle($pill, 76, 431, 390, 58)
$pill.Dispose()
$routePen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(255, 103, 209, 205), 3)
$graphics.DrawLine($routePen, 95, 460, 134, 460)
$graphics.DrawLine($routePen, 158, 460, 197, 460)
$routePen.Dispose()
$routeDot = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
foreach ($x in @(89, 130, 193)) { $graphics.FillEllipse($routeDot, $x, 455, 10, 10) }
$routeDot.Dispose()
$pillText = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$graphics.DrawString("NDLS   CNB   PRYJ", $labelFont, $pillText, 222, 450)
$pillText.Dispose()

$techPill = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(235, 238, 249, 248))
$graphics.FillRectangle($techPill, 76, 540, 301, 48)
$techPill.Dispose()
$techText = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 8, 38, 50))
$graphics.DrawString("AWS SAM   +   DOCKER", $labelFont, $techText, 94, 553)
$techText.Dispose()

$snow = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(185, 255, 255, 255))
foreach ($point in @(@(1090,90,5),@(1174,147,4),@(1004,214,3),@(1204,302,5),@(1082,390,3),@(1162,487,4),@(952,547,3),@(1238,570,3))) {
    $graphics.FillEllipse($snow, [int]$point[0], [int]$point[1], [int]$point[2], [int]$point[2])
}
$snow.Dispose()

$titleFont.Dispose()
$subFont.Dispose()
$labelFont.Dispose()
$bodyFont.Dispose()
$white.Dispose()
$mint.Dispose()
$muted.Dispose()
$graphics.Dispose()
$bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$bitmap.Dispose()
Write-Output "Created $outputPath"
