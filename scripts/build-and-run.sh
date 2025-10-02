#!/bin/bash

set -e

echo "🚀 Запуск сборки и развертывания LiDAR проекта..."

# Создание необходимых директорий
mkdir -p logs
mkdir -p data/postgres
mkdir -p data/redis
mkdir -p data/minio

# Проверка наличия Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker перед запуском."
    exit 1
fi

# Проверка наличия Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите его перед запуском."
    exit 1
fi

# Функция для логов
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Остановка существующих контейнеров
log "🛑 Остановка существующих контейнеров..."
docker-compose down

# Сборка образов
log "🔨 Сборка Docker образов..."
docker-compose build

# Запуск сервисов
log "🚀 Запуск сервисов..."
docker-compose up -d

# Ожидание запуска сервисов
log "⏳ Ожидание запуска сервисов..."
sleep 30

# Проверка статуса сервисов
log "🔍 Проверка статуса сервисов..."

# Проверка бэкенда
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    log "✅ Бэкенд запущен и доступен"
else
    log "❌ Бэкенд не доступен"
    docker-compose logs backend
    exit 1
fi

# Проверка фронтенда
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    log "✅ Фронтенд запущен и доступен"
else
    log "❌ Фронтенд не доступен"
    docker-compose logs frontend
    exit 1
fi

# Инициализация базы данных (если нужно)
log "🗄️ Инициализация базы данных..."
docker-compose exec backend python -c "
from app.core.database import init_db
init_db()
print('База данных инициализирована')
"

log "🎉 Развертывание завершено!"
echo ""
echo "📊 Доступные сервисы:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo "   MinIO (файлы): http://localhost:9000"
echo ""
echo "📝 Логи можно посмотреть: ./logs/"

# Показать логи в реальном времени (опционально)
read -p "Показать логи в реальном времени? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker-compose logs -f
fi