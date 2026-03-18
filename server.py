import http.server
import socketserver
PORT=8000
Handler=http.server.SimpleHTTPRequestHandler
with socketserver.TCPServer(('', PORT), Handler) as httpd:
    print(f'Server running at: http://localhost:{PORT}')
    print('Open: http://localhost:8000/login.html')
    httpd.serve_forever()
