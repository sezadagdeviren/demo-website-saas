#!/bin/bash
set -e

echo "Applying Nginx configuration..."

# Use current directory
APPLY_PWD=$(pwd)

# Copy config to sites-available
echo "Copying nginx config (requires sudo)..."
sudo cp "$APPLY_PWD/nginx_prod.conf" /etc/nginx/sites-available/demosaas

# Enable site
echo "Enabling site..."
sudo ln -sf /etc/nginx/sites-available/demosaas /etc/nginx/sites-enabled/default

# Test config
echo "Testing Nginx config..."
sudo nginx -t

# Restart Nginx
echo "Restarting Nginx..."
sudo systemctl restart nginx

echo "Nginx setup completed!"
