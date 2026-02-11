import { createServer } from 'http'
import { stat, createReadStream } from 'fs'
import { extname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

const serveRemote = (port, remoteName) => {
    const server = createServer((req, res) => {
        let filePath = join(__dirname, `../apps/${remoteName}/.output/public`, req.url)

        // Serve the remoteEntry.js file from the correct location
        if (req.url === '/remoteEntry.js') {
            filePath = join(__dirname, `../apps/${remoteName}/.output/server/chunks/remoteEntry.js`)
        }

        stat(filePath, (err, stats) => {
            if (err) {
                res.statusCode = 404
                res.end('Not found')

                return
            }

            if (!stats.isFile()) {
                res.statusCode = 404
                res.end('Not found')

                return
            }

            const ext = extname(filePath)
            const contentType =
                {
                    '.js': 'application/javascript',
                    '.css': 'text/css',
                    '.html': 'text/html',
                    '.json': 'application/json',
                }[ext] || 'text/plain'

            res.setHeader('Content-Type', contentType)
            res.setHeader('Access-Control-Allow-Origin', '*')
            createReadStream(filePath).pipe(res)
        })
    })

    server.listen(port, () => {
        console.log(`${remoteName} serving at http://localhost:${port}`)
    })
}

// Start servers for both remote applications
serveRemote(3001, 'remote-app-1')
serveRemote(3002, 'remote-app-2')
