#!/bin/bash

# Start FastAPI backend
echo "Starting FastAPI backend on port 8000..."
python3 run_api.py &
FASTAPI_PID=$!

# Wait a bit for FastAPI to start
sleep 2

# Start Node.js frontend server
echo "Starting Node.js frontend server on port 5000..."
npm run dev &
NODEJS_PID=$!

# Function to cleanup on exit
cleanup() {
    echo "Stopping servers..."
    kill $FASTAPI_PID $NODEJS_PID 2>/dev/null
    exit
}

# Trap SIGINT and SIGTERM
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait $FASTAPI_PID $NODEJS_PID
