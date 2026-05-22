# 🚀 Deployment Guide — NIDS Dashboard

## Complete Deployment Instructions for All Environments

---

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Build for Production](#build-for-production)
- [Deployment Options](#deployment-options)
  - [1. Local Network (LAN)](#1-local-network-lan)
  - [2. Static Hosting Services](#2-static-hosting-services)
  - [3. Docker](#3-docker)
  - [4. Nginx](#4-nginx)
  - [5. Apache](#5-apache)
  - [6. Python HTTP Server](#6-python-http-server)
- [CI/CD Pipeline](#cicd-pipeline)
- [Environment Configuration](#environment-configuration)
- [SSL/HTTPS Setup](#sslhttps-setup)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

---

## Overview

The NIDS Dashboard is a **fully static web application** — it's a single `index.html` file with all JavaScript and CSS inlined. This makes deployment extremely simple: just serve the `dist/` folder from any web server.

```
Build Output:
  dist/
    └── index.html    ← Single file, everything inlined (~747 KB)
```

---

## Prerequisites

| Requirement | Version | Installation |
|-------------|---------|-------------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org/) |
| npm | 9+ | Included with Node.js |
| Git | Any | [git-scm.com](https://git-scm.com/) |

Optional (for specific deployment methods):
| Tool | Purpose |
|------|---------|
| Docker | Container deployment |
| Nginx | Production web server |
| Python 3 | Simple HTTP server |

---

## Build for Production

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Build

```bash
npm run build
```

This creates the `dist/` folder with a single `index.html` file.

### Step 3: Verify Build

```bash
# Check the output
ls -la dist/
# Should show: index.html (~747 KB)

# Preview locally
npm run preview
# Opens at http://localhost:4173
```

### Or use the provided script:

```bash
# Linux/macOS
chmod +x scripts/build.sh
./scripts/build.sh

# Windows
scripts\build.bat
```

---

## Deployment Options

### 1. Local Network (LAN)

Deploy the app so anyone on your local network can access it.

#### Option A: Using the provided script

```bash
# Linux/macOS
chmod +x scripts/deploy-lan.sh
./scripts/deploy-lan.sh

# Windows
scripts\deploy-lan.bat
```

#### Option B: Using Vite's built-in LAN support

```bash
# Development mode (with HMR)
npm run dev -- --host 0.0.0.0 --port 5173

# Production preview
npm run preview -- --host 0.0.0.0 --port 4173
```

Then access from any device on your network:
```
http://<your-machine-ip>:5173    (dev mode)
http://<your-machine-ip>:4173    (production preview)
```

To find your machine's IP address:
```bash
# Linux
hostname -I | awk '{print $1}'

# macOS
ipconfig getifaddr en0

# Windows
ipconfig | findstr /i "IPv4"
```

#### Option C: Using npx serve

```bash
# Install serve globally (optional)
npm install -g serve

# Serve the dist folder on LAN
npx serve dist -l tcp://0.0.0.0:8080
```

Access at: `http://<your-machine-ip>:8080`

#### Option D: Using Python HTTP Server

```bash
cd dist
python3 -m http.server 8080 --bind 0.0.0.0
```

Access at: `http://<your-machine-ip>:8080`

---

### 2. Static Hosting Services

#### Netlify

**Method 1: Git-based deployment**

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [netlify.com](https://app.netlify.com/) → "Add new site" → "Import from Git"
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click "Deploy site"

**Method 2: Drag and drop**

1. Run `npm run build` locally
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `dist/` folder onto the page
4. Your site is live instantly

**Method 3: Netlify CLI**

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=dist
```

#### Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

Configure when prompted:
- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`

#### GitHub Pages

1. Install the deployment tool:
```bash
npm install -D gh-pages
```

2. Add to `package.json`:
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

4. Enable GitHub Pages in repository settings:
   - Settings → Pages → Source: `gh-pages` branch

#### Cloudflare Pages

1. Push code to GitHub
2. Go to [Cloudflare Pages](https://pages.cloudflare.com/)
3. Create new project → Connect Git repository
4. Configure:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

#### Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
```

Configure:
- **Public directory:** `dist`
- **Single page app:** Yes
- **Overwrite index.html:** No

```bash
npm run build
firebase deploy
```

#### AWS S3 + CloudFront

```bash
# Install AWS CLI
pip install awscli
aws configure

# Create S3 bucket
aws s3 mb s3://nids-dashboard

# Build and upload
npm run build
aws s3 sync dist/ s3://nids-dashboard --delete

# Enable static hosting
aws s3 website s3://nids-dashboard --index-document index.html
```

---

### 3. Docker

#### Dockerfile

Create `Dockerfile` in the project root:

```dockerfile
# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf

Create `nginx.conf` in the project root:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;

    # Cache headers
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

#### Build and Run

```bash
# Build the Docker image
docker build -t nids-dashboard .

# Run the container
docker run -d -p 8080:80 --name nids nids-dashboard

# Access at http://localhost:8080
```

#### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  nids-dashboard:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
    networks:
      - nids-net

networks:
  nids-net:
    driver: bridge
```

```bash
docker-compose up -d
```

---

### 4. Nginx

#### Install Nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx

# macOS
brew install nginx
```

#### Configure

Create `/etc/nginx/sites-available/nids-dashboard`:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # or your server IP

    root /var/www/nids-dashboard;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript
               text/xml application/xml application/xml+rss text/javascript
               image/svg+xml;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Main location
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Deny access to hidden files
    location ~ /\. {
        deny all;
    }
}
```

#### Deploy

```bash
# Build the project
npm run build

# Copy to web root
sudo mkdir -p /var/www/nids-dashboard
sudo cp -r dist/* /var/www/nids-dashboard/

# Enable the site
sudo ln -s /etc/nginx/sites-available/nids-dashboard /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

### 5. Apache

#### Configure

Create `/etc/apache2/sites-available/nids-dashboard.conf`:

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/nids-dashboard

    <Directory /var/www/nids-dashboard>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted

        # SPA fallback
        FallbackResource /index.html
    </Directory>

    # Security headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"

    # Compression
    <IfModule mod_deflate.c>
        AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json
    </IfModule>

    ErrorLog ${APACHE_LOG_DIR}/nids-dashboard_error.log
    CustomLog ${APACHE_LOG_DIR}/nids-dashboard_access.log combined
</VirtualHost>
```

#### Deploy

```bash
# Build
npm run build

# Copy files
sudo mkdir -p /var/www/nids-dashboard
sudo cp -r dist/* /var/www/nids-dashboard/

# Enable site
sudo a2ensite nids-dashboard
sudo a2enmod headers deflate

# Test and reload
sudo apache2ctl configtest
sudo systemctl reload apache2
```

---

### 6. Python HTTP Server

For quick testing or simple LAN deployment:

```bash
# Build first
npm run build

# Serve with Python
cd dist
python3 -m http.server 8080 --bind 0.0.0.0
```

For a more robust Python server, create `scripts/serve.py`:

```python
#!/usr/bin/env python3
"""Simple production-ready HTTP server for NIDS Dashboard."""

import http.server
import socketserver
import os
import sys
import socket

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
DIRECTORY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        super().end_headers()

def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

if __name__ == '__main__':
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(('0.0.0.0', PORT), Handler) as httpd:
        local_ip = get_local_ip()
        print(f"🛡️  NIDS Dashboard Server")
        print(f"   Local:   http://localhost:{PORT}")
        print(f"   Network: http://{local_ip}:{PORT}")
        print(f"   Serving: {os.path.abspath(DIRECTORY)}")
        print(f"   Press Ctrl+C to stop")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Server stopped.")
            httpd.shutdown()
```

```bash
python3 scripts/serve.py 8080
```

---

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist/

  deploy-netlify:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Download artifact
        uses: actions/download-artifact@v4
        with:
          name: dist
          path: dist/

      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v3
        with:
          publish-dir: './dist'
          production-branch: main
          github-token: ${{ secrets.GITHUB_TOKEN }}
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}

  deploy-docker:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t nids-dashboard:${{ github.sha }} .

      - name: Save Docker image
        run: docker save nids-dashboard:${{ github.sha }} | gzip > nids-dashboard.tar.gz

      - name: Upload Docker image
        uses: actions/upload-artifact@v4
        with:
          name: docker-image
          path: nids-dashboard.tar.gz
```

### GitLab CI

Create `.gitlab-ci.yml`:

```yaml
stages:
  - build
  - deploy

build:
  stage: build
  image: node:20-alpine
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 week

deploy:
  stage: deploy
  image: alpine:latest
  only:
    - main
  before_script:
    - apk add --no-cache rsync openssh
  script:
    - rsync -avz --delete dist/ user@server:/var/www/nids-dashboard/
```

---

## Environment Configuration

### Custom Base URL

If deploying to a subdirectory (e.g., `https://example.com/nids/`), update `vite.config.ts`:

```typescript
export default defineConfig({
  base: '/nids/',
  // ... rest of config
});
```

### Environment Variables

Create `.env` for development:

```bash
VITE_APP_TITLE=NIDS Dashboard
VITE_API_URL=http://localhost:3000
```

Create `.env.production`:

```bash
VITE_APP_TITLE=NIDS Dashboard - Production
VITE_API_URL=https://api.example.com
```

---

## SSL/HTTPS Setup

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx  # Nginx
sudo apt install certbot python3-certbot-apache # Apache

# Get certificate (Nginx)
sudo certbot --nginx -d your-domain.com

# Get certificate (Apache)
sudo certbot --apache -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Self-Signed Certificate (LAN)

```bash
# Generate self-signed cert
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem \
  -days 365 -nodes -subj "/CN=nids-dashboard"

# Use with Python server
python3 -c "
import http.server, ssl
httpd = http.server.HTTPServer(('0.0.0.0', 8443), http.server.SimpleHTTPRequestHandler)
httpd.socket = ssl.wrap_socket(httpd.socket, keyfile='key.pem', certfile='cert.pem', server_side=True)
httpd.serve_forever()
"
```

---

## Monitoring

### Health Check Endpoint

For production deployments, add a simple health check. Create `dist/health.json`:

```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Uptime Monitoring

Use services like:
- [UptimeRobot](https://uptimerobot.com/) — Free tier available
- [Healthchecks.io](https://healthchecks.io/) — Open source
- [StatusCake](https://www.statuscake.com/) — Free tier available

---

## Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| **Blank page after deployment** | Check `base` in `vite.config.ts` matches your URL path |
| **404 on refresh** | Configure SPA fallback (`try_files $uri /index.html`) |
| **CORS errors** | Add CORS headers to your web server |
| **Large bundle size** | Run `npm run build` and check `dist/index.html` size |
| **Port already in use** | Use `lsof -i :8080` to find and kill the process |
| **Cannot access from LAN** | Check firewall rules, ensure `--host 0.0.0.0` is set |
| **SSL certificate error** | Verify certificate path and permissions |

### Firewall Configuration

```bash
# Allow HTTP/HTTPS through firewall
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 8080/tcp  # Custom port

# Check firewall status
sudo ufw status
```

### Debug Mode

```bash
# Verbose build output
npm run build -- --debug

# Check TypeScript errors
npx tsc --noEmit

# Preview with verbose logging
npm run preview -- --debug
```

---

## Quick Reference

| Task | Command |
|------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` |
| Build | `npm run build` |
| Preview build | `npm run preview` |
| Deploy to LAN | `./scripts/deploy-lan.sh` |
| Run project | `./scripts/run.sh` |
| Docker build | `docker build -t nids-dashboard .` |
| Docker run | `docker run -d -p 8080:80 nids-dashboard` |
| Python serve | `python3 -m http.server 8080 --bind 0.0.0.0` |
