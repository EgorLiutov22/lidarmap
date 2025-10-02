#!/bin/bash

echo "Настройка Python окружения"
cd backend
python -m venv venv
source venv/bin/activate  # Для Windows: venv\Scripts\activate

pip install --upgrade pip
pip install -r requirements.txt

echo "Настройка Node.js окружения для фронтенда"
cd ../frontend
npm install

echo "Окружение готово"
echo ""
echo "Для запуска бэкенда: cd backend && source venv/bin/activate && uvicorn main:app --reload"
echo "Для запуска фронтенда: cd frontend && npm run dev"