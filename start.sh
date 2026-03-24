#!/bin/bash

cd /opt/uniforma/frontend || exit

echo "🚀 Starting frontend clean..."

pm2 start npm --name "frontend" -- start

pm2 save

echo "✅ Frontend running"
