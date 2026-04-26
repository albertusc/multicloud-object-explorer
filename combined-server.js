const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const ROOT_DIR = __dirname;

const server = http.createServer((req, res) => {
    console.log(`Request for ${req.url}`);
    
    // Set CORS headers for all responses
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Amz-Date, X-Api-Key, X-Amz-Security-Token');
    res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Parse the URL
    const parsedUrl = url.parse(req.url, true);
    
    // Handle OCI API endpoints
    if (parsedUrl.pathname.startsWith('/oci/')) {
        handleOciRequests(req, res, parsedUrl);
        return;
    }
    
    // Handle file uploads
    if (req.method === 'POST' && parsedUrl.pathname === '/upload') {
        handleFileUpload(req, res);
        return;
    }
    
    // Serve static files
    serveStaticFiles(req, res, parsedUrl);
});

// Function to handle OCI API requests
function handleOciRequests(req, res, parsedUrl) {
    // Handle OCI bucket listing
    if (parsedUrl.pathname === '/oci/listBuckets') {
        parseJsonBody(req)
        .then(() => {
            try {
                console.log('Received OCI bucket list request');
                
                // In a real implementation, this would use the OCI SDK to list buckets
                // For this demo, we'll return mock data
                const mockBuckets = [
                    { name: 'oci-bucket-1', timeCreated: new Date().toISOString() },
                    { name: 'oci-bucket-2', timeCreated: new Date().toISOString() },
                    { name: 'oci-documents', timeCreated: new Date().toISOString() }
                ];
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    buckets: mockBuckets
                }));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: error.message }));
            }
        })
        .catch((error) => {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
        });
        return;
    }
    
    // Handle OCI object listing
    if (parsedUrl.pathname === '/oci/listObjects') {
        parseJsonBody(req)
        .then((data) => {
            try {
                console.log(`Received OCI object list request for bucket: ${data.bucketName}`);
                
                // In a real implementation, this would use the OCI SDK to list objects
                // For this demo, we'll return mock data
                const mockObjects = [
                    { name: 'document.pdf', size: 1024000, timeCreated: new Date().toISOString() },
                    { name: 'image.jpg', size: 2048000, timeCreated: new Date().toISOString() },
                    { name: 'data.json', size: 5120, timeCreated: new Date().toISOString() },
                    { name: 'backup.zip', size: 10485760, timeCreated: new Date().toISOString() },
                    { name: 'config.xml', size: 2048, timeCreated: new Date().toISOString() }
                ];
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    objects: mockObjects
                }));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: error.message }));
            }
        })
        .catch((error) => {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
        });
        return;
    }
    
    // Default response for unknown OCI endpoints
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'OCI endpoint not found' }));
}

// Function to handle file uploads
function handleFileUpload(req, res) {
    parseJsonBody(req)
    .then((data) => {
        try {
            console.log('Received upload request:', data.filename);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: true, 
                message: `File ${data.filename} processed successfully` 
            }));
        } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: error.message }));
        }
    })
    .catch((error) => {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: error.message }));
    });
}

function parseJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
            if (body.length > 1024 * 1024) {
                reject(new Error('Request body too large'));
                req.destroy();
            }
        });
        req.on('end', () => {
            if (!body) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error('Invalid JSON request body'));
            }
        });
        req.on('error', reject);
    });
}

// Function to serve static files
function serveStaticFiles(req, res, parsedUrl) {
    const requestedPath = decodeURIComponent(parsedUrl.pathname || '/');
    const safeRelativePath = requestedPath.replace(/^\/+/, '');
    const resolvedPath = requestedPath === '/'
        ? path.join(ROOT_DIR, 'index.html')
        : path.join(ROOT_DIR, path.normalize(safeRelativePath));

    if (!resolvedPath.startsWith(ROOT_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    const extname = path.extname(resolvedPath).toLowerCase();
    let contentType = 'text/html';
    
    switch (extname) {
        case '.js':
            contentType = 'text/javascript';
            break;
        case '.css':
            contentType = 'text/css';
            break;
        case '.json':
            contentType = 'application/json';
            break;
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
        case '.jpeg':
            contentType = 'image/jpeg';
            break;
        case '.svg':
            contentType = 'image/svg+xml';
            break;
    }
    
    fs.readFile(resolvedPath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('File not found');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${error.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
}

// Handle server errors
server.on('error', (error) => {
    console.error(`Server error: ${error.message}`);
    if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please close the application using that port or change the PORT value.`);
    }
});

server.listen(PORT, () => {
    console.log(`Combined server running at http://localhost:${PORT}/`);
    console.log(`- Website: http://localhost:${PORT}/`);
    console.log(`- OCI API: http://localhost:${PORT}/oci/`);
    console.log(`Press Ctrl+C to stop the server`);
});