param(
    [string]$MongoUsername = "nguyentuanthanh09870_db_user",
    [string]$MongoClusterHost = "cluster0.darzzpz.mongodb.net",
    [string]$DatabaseName = "GroceryStoreDb"
)

$ErrorActionPreference = "Stop"
$projectPath = Join-Path $PSScriptRoot "backend\GroceryStore.Api\GroceryStore.Api.csproj"

if (-not (Test-Path -LiteralPath $projectPath)) {
    throw "Không tìm thấy dự án backend tại $projectPath"
}

Write-Host "Cau hinh ket noi MongoDB Atlas cho Grovia" -ForegroundColor Cyan
Write-Host "Mat khau chi duoc luu trong .NET User Secrets tren may nay." -ForegroundColor DarkGray
$securePassword = Read-Host "Nhap mat khau cua MongoDB Atlas user '$MongoUsername'" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    if ([string]::IsNullOrWhiteSpace($plainPassword)) {
        throw "Mat khau khong duoc de trong."
    }

    $encodedUsername = [Uri]::EscapeDataString($MongoUsername)
    $encodedPassword = [Uri]::EscapeDataString($plainPassword)
    $connectionString = "mongodb+srv://${encodedUsername}:${encodedPassword}@${MongoClusterHost}/?retryWrites=true&w=majority&appName=Cluster0"

    $jwtBytes = New-Object byte[] 48
    $randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $randomGenerator.GetBytes($jwtBytes)
    }
    finally {
        $randomGenerator.Dispose()
    }
    $jwtKey = [Convert]::ToBase64String($jwtBytes)

    $secretJson = @{
        "MongoDb:ConnectionString" = $connectionString
        "MongoDb:DatabaseName" = $DatabaseName
        "Jwt:Key" = $jwtKey
    } | ConvertTo-Json -Compress

    $secretJson | dotnet user-secrets set --project $projectPath
    if ($LASTEXITCODE -ne 0) {
        throw "Khong the luu cau hinh bang .NET User Secrets."
    }

    Write-Host "`nDa luu cau hinh an toan." -ForegroundColor Green
    Write-Host "Chay backend bang lenh: dotnet run --project backend\GroceryStore.Api" -ForegroundColor White
    Write-Host "Sau do kiem tra: http://localhost:5077/api/database/ping" -ForegroundColor White
}
finally {
    if ($passwordPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    }
    $plainPassword = $null
    $connectionString = $null
    $secretJson = $null
}
