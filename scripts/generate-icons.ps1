Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\DELL\.gemini\antigravity-ide\brain\475cca84-0b56-4748-96ae-1841233f6cf1\media__1783502664871.png"
$icoPath = "g:\Company DigitalDose\Invoice-Generator\public\icon.ico"
$pngPath = "g:\Company DigitalDose\Invoice-Generator\public\icon.png"

# Copy original PNG directly as public/icon.png
Copy-Item $srcPath -Destination $pngPath -Force

$srcImg = [System.Drawing.Image]::FromFile($srcPath)

# Standard sizes for ICO
$sizes = @(16, 32, 48, 64, 128, 256)
$pngBytes = @()

foreach ($size in $sizes) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($srcImg, 0, 0, $size, $size)
    $g.Dispose()
    
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bytes = $ms.ToArray()
    $pngBytes += ,$bytes
    $bmp.Dispose()
}
$srcImg.Dispose()

# Now compile the ICO file
$fileStream = New-Object System.IO.FileStream($icoPath, [System.IO.FileMode]::Create)
$binaryWriter = New-Object System.IO.BinaryWriter($fileStream)

# Header
$binaryWriter.Write([UInt16]0) # Reserved
$binaryWriter.Write([UInt16]1) # Type (1 = Icon)
$binaryWriter.Write([UInt16]$sizes.Count) # Count of images

# Calculate offsets
# ICO header is 6 bytes.
# Each entry is 16 bytes.
# Total header/directory size = 6 + 16 * count
$offset = 6 + 16 * $sizes.Count

for ($i = 0; $i -lt $sizes.Count; $i++) {
    $size = $sizes[$i]
    $bytes = $pngBytes[$i]
    $dataLength = $bytes.Length
    
    # Directory entry
    $w = if ($size -eq 256) { 0 } else { $size }
    $h = if ($size -eq 256) { 0 } else { $size }
    $binaryWriter.Write([Byte]$w)
    $binaryWriter.Write([Byte]$h)
    $binaryWriter.Write([Byte]0) # Color count
    $binaryWriter.Write([Byte]0) # Reserved
    $binaryWriter.Write([UInt16]1) # Planes
    $binaryWriter.Write([UInt16]32) # Bits per pixel
    $binaryWriter.Write([UInt32]$dataLength) # Size of image data
    $binaryWriter.Write([UInt32]$offset) # Offset of image data
    
    $offset += $dataLength
}

# Write image data
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $bytes = $pngBytes[$i]
    $binaryWriter.Write($bytes, 0, $bytes.Length)
}

$binaryWriter.Close()
$fileStream.Close()

Write-Host "ICO file created successfully at $icoPath"
