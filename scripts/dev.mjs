// Launch the mock API first, then Vite, with one cross-platform command.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createMockApi } from '../server/mock-api.mjs'

const port = Number(process.env.HOTEL_API_PORT || 3002)
const api = createMockApi()
let client
let stopping = false
function stop() {
  if (stopping) return
  stopping = true
  if (client && !client.killed) client.kill()
  if (api.listening) api.close()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
api.on('error', error => {
  console.error(`Could not start mock API on port ${port}: ${error.message}`)
  process.exitCode = 1
  stop()
})
api.listen(port, '127.0.0.1', () => {
  console.log(`HotelFlow Mock API: http://127.0.0.1:${port}/api/listings`)
  const vite = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))
  client = spawn(process.execPath, [vite, ...process.argv.slice(2)], { stdio: 'inherit' })
  client.on('error', error => { console.error(error.message); process.exitCode = 1; stop() })
  client.on('exit', code => { if (!stopping) process.exitCode = code ?? 0; stop() })
})
