import { createMockApi } from './mock-api.mjs'

const port = Number(process.env.HOTEL_API_PORT || 3002)
const server = createMockApi()
server.on('error', error => {
  console.error(`Mock API failed: ${error.message}`)
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  console.log(`HotelFlow Mock API: http://127.0.0.1:${port}/api/listings`)
})
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close())
}
