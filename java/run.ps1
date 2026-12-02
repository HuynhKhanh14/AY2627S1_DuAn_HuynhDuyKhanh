# ==============================================================================
# Script PowerShell biên dịch và thực thi chương trình Java SE 25 trên Windows
# Yêu cầu: Oracle JDK 25 (javac và java có sẵn trong PATH)
# Không dùng Maven, Gradle hay thư viện ngoài.
# ==============================================================================

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
Set-Location $RootDir

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host " [PPRIM-Explorer Java SE 25] Bien dich & Chay kien truc Server/Client" -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path "java\bin" | Out-Null

Write-Host "--> Dang bien dich toan bo file .java bang javac..."
javac -d java\bin -sourcepath java\src `
  java\src\com\pprim\Main.java `
  java\src\com\pprim\client\Experiment1MiningBenchmarkClient.java `
  java\src\com\pprim\client\Experiment2SanitizationCompareClient.java `
  java\src\com\pprim\client\Experiment3SensitivitySweepClient.java

Write-Host "--> Bien dich thanh cong vao java\bin\" -ForegroundColor Green
Write-Host "--> Dang khoi chay chuong trinh..."
java -cp java\bin com.pprim.Main @args
