#!/bin/bash

# Environment Seçimi (local, vm, prod)
ENV_TYPE=$1

if [ -z "$ENV_TYPE" ]; then
    echo "Lütfen bir environment tipi belirtin: local, vm, prod"
    echo "Örnek: ./apply.sh local"
    exit 1
fi

TEMPLATE_FILE="infrastructure/env/templates/.env.${ENV_TYPE}.template"

if [ ! -f "$TEMPLATE_FILE" ]; then
    echo "Hata: Template dosyası bulunamadı: $TEMPLATE_FILE"
    exit 1
fi

echo "--- $ENV_TYPE ortamı için .env dosyaları yapılandırılıyor ---"

# 1. Root .env
cp "$TEMPLATE_FILE" .env && echo "✅ Ana dizin .env güncellendi."

# Fonksiyon: Dosyayı kopyala (eğer klasör varsa)
copy_if_exists() {
    local src=$1
    local dest=$2
    local label=$3
    local dir=$(dirname "$dest")
    if [ -d "$dir" ]; then
        cp "$src" "$dest" && echo "✅ $label güncellendi."
    else
        echo "ℹ️ $label atlandı (Klasör bulunamadı: $dir)"
    fi
}

copy_if_exists "$TEMPLATE_FILE" "apps/api/.env" "apps/api/.env"
copy_if_exists "$TEMPLATE_FILE" "apps/marketplace/.env.local" "apps/marketplace/.env.local"
copy_if_exists "$TEMPLATE_FILE" "apps/admin/.env.local" "apps/admin/.env.local"
copy_if_exists "$TEMPLATE_FILE" "packages/database/.env" "packages/database/.env"

echo "--- Bitti. Uygulamaları yeniden başlatmayı unutmayın! ---"
