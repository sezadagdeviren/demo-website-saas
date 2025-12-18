#!/bin/bash
set -e

echo "Applying Nginx configuration..."

# Copy config to sites-available
cp /root/demo-website-saas/nginx_prod.conf /etc/nginx/sites-available/demosaas

# Enable site
ln -sf /etc/nginx/sites-available/demosaas /etc/nginx/sites-enabled/default

# Test config
nginx -t

# Restart Nginx
systemctl restart nginx

echo "Nginx setup completed!"
