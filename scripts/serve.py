#!/usr/bin/env python3
"""
NIDS Dashboard — Simple HTTP Server
====================================
A production-ready HTTP server for serving the NIDS Dashboard.

Usage:
    python3 scripts/serve.py [port]
    python3 scripts/serve.py 8080

Features:
    - Serves the dist/ folder
    - LAN-accessible (binds to 0.0.0.0)
    - Security headers
    - Cache control
    - Colored output with network URL
"""

import http.server
import socketserver
import os
import sys
import socket

# Configuration
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
DIST_DIR = os.path.join(PROJECT_DIR, 'dist')


class NIDSHandler(http.server.SimpleHTTPRequestHandler):
    """Custom HTTP handler with security headers and SPA support."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST_DIR, **kwargs)

    def end_headers(self):
        """Add security and cache headers."""
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-XSS-Protection', '1; mode=block')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')

        # Cache static assets
        if self.path.endswith(('.js', '.css', '.png', '.jpg', '.svg', '.ico')):
            self.send_header('Cache-Control', 'public, max-age=31536000, immutable')
        else:
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')

        super().end_headers()

    def do_GET(self):
        """Handle GET requests with SPA fallback."""
        # If file doesn't exist, serve index.html (SPA routing)
        file_path = os.path.join(DIST_DIR, self.path.lstrip('/'))
        if not os.path.exists(file_path) and not os.path.isdir(file_path):
            self.path = '/index.html'
        super().do_GET()

    def log_message(self, format, *args):
        """Custom log format."""
        timestamp = self.log_date_time_string()
        print(f"  [{timestamp}] {args[0]}")


def get_local_ip():
    """Get the local network IP address."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip


def main():
    """Start the HTTP server."""
    # Check if dist exists
    if not os.path.isdir(DIST_DIR):
        print("❌ dist/ directory not found.")
        print("   Run 'npm run build' first.")
        sys.exit(1)

    if not os.path.isfile(os.path.join(DIST_DIR, 'index.html')):
        print("❌ dist/index.html not found.")
        print("   Run 'npm run build' first.")
        sys.exit(1)

    local_ip = get_local_ip()

    print(f"🛡️  NIDS Dashboard Server")
    print(f"{'=' * 45}")
    print(f"")
    print(f"  📍 Local:   http://localhost:{PORT}")
    print(f"  📍 Network: http://{local_ip}:{PORT}")
    print(f"")
    print(f"  📂 Serving: {DIST_DIR}")
    print(f"  🔒 Security headers enabled")
    print(f"")
    print(f"  Press Ctrl+C to stop")
    print(f"{'=' * 45}")
    print(f"")
    print(f"  Request log:")

    try:
        with socketserver.TCPServer(('0.0.0.0', PORT), NIDSHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print(f"\n\n👋 Server stopped.")
        httpd.shutdown()
    except OSError as e:
        if e.errno == 48 or e.errno == 98:
            print(f"\n❌ Port {PORT} is already in use.")
            print(f"   Try a different port: python3 scripts/serve.py 9090")
        else:
            print(f"\n❌ Error: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()
