import assert from 'node:assert/strict'
import { handler } from '../deploy/handler.cjs'
import { places, startTrip } from '../src/data.js'

process.chdir('deploy')
async function request(path, body) {
  const method = body ? 'POST' : 'GET'
  const response = await handler(
    {
      version: '2.0',
      rawPath: path,
      rawQueryString: '',
      headers: { host: 'example.invalid', 'content-type': 'application/json' },
      requestContext: {
        http: { method, path, sourceIp: '127.0.0.1', protocol: 'HTTP/1.1' },
        stage: '$default',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
    {},
  )
  assert.equal(response.statusCode, 200)
  return response
}
assert.match((await request('/')).body, /WinterWander/)
for (const id of ['kashmir', ...places.map((place) => place.id)]) {
  const image = await request(`/images/${id}.webp`)
  assert.ok(image.isBase64Encoded, id)
  assert.equal(Buffer.from(image.body, 'base64').toString('ascii', 8, 12), 'WEBP', id)
}
assert.equal(JSON.parse((await request('/api/health')).body).status, 'ok')
if (!process.env.BEDROCK_MODEL_ID) {
  const reply = await request('/api/mate', { trip: startTrip(true), question: 'Why Rishikesh?' })
  assert.match(JSON.parse(reply.body).reply, /Rishikesh/)
}
console.log('Lambda HTTP API v2 smoke tests passed')
