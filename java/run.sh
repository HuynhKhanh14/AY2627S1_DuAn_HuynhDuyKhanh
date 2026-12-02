#!/bin/bash
# ==============================================================================
# Script biên dịch và thực thi chương trình Java PPRIM-Explorer (Pure Java SE 25)
# Yêu cầu: Oracle JDK 25 / Java SE 25 (Không Maven, không Gradle, không .jar ngoài)
# ==============================================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
ROOT_DIR="$(cd "$DIR/.." && pwd)"
cd "$ROOT_DIR"

echo "======================================================================"
echo " [PPRIM-Explorer Java SE 25] Bien dich kien truc Server/Client"
echo "======================================================================"

mkdir -p java/bin

echo "--> Dang bien dich toan bo source .java bang 'javac'..."
javac --release 25 -d java/bin -sourcepath java/src \
  java/src/com/pprim/Main.java \
  java/src/com/pprim/client/Experiment1MiningBenchmarkClient.java \
  java/src/com/pprim/client/Experiment2SanitizationCompareClient.java \
  java/src/com/pprim/client/Experiment3SensitivitySweepClient.java 2>/dev/null || \
javac -d java/bin -sourcepath java/src \
  java/src/com/pprim/Main.java \
  java/src/com/pprim/client/Experiment1MiningBenchmarkClient.java \
  java/src/com/pprim/client/Experiment2SanitizationCompareClient.java \
  java/src/com/pprim/client/Experiment3SensitivitySweepClient.java

echo "--> Bien dich thanh cong vao thu muc java/bin/"
echo "--> Dang khoi chay chuong trinh CLI..."
java -cp java/bin com.pprim.Main "$@"
