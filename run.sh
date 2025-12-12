#!/bin/bash

set -e

echo "--------------------------------------------"
echo " Ensolvers Hirelens Challenge - Full Stack Implementation Exercise "
echo "--------------------------------------------"

# Detect OS (Linux/Mac)
OS=$(uname)
echo "Sistema detectado: $OS"

echo ""
echo "1) Levantando Docker (PostgreSQL)..."
docker-compose -f backend/docker-compose.yml up -d

echo ""
echo "Esperando a que PostgreSQL esté disponible..."
sleep 3

echo ""
echo "2) Configurando BACKEND..."
cd backend

echo "Instalando dependencias del backend..."
npm install

echo "Ejecutando migraciones..."
npm run migration:run

echo "Levantando backend en segundo plano..."
npm run start:dev &
BACKEND_PID=$!

cd ..

echo ""
echo "3) Configurando FRONTEND..."
cd frontend

echo "Instalando dependencias del frontend..."
npm install

echo "Levantando frontend..."
npm run dev &
FRONTEND_PID=$!

cd ..

echo ""
echo "--------------------------------------------"
echo " La aplicación está corriendo correctamente! "
echo "--------------------------------------------"
echo "Frontend:  http://localhost:5173"
echo "Backend:   http://localhost:3000"
echo "Postgres:  localhost:5432"
echo ""
echo "Para detener todo: CTRL+C (detendrá frontend y backend)"
echo "Los contenedores de Docker seguirán activos hasta: docker-compose down"
echo ""

# Esperar a que ambos procesos terminen
wait $BACKEND_PID
wait $FRONTEND_PID
