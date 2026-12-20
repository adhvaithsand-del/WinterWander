import test from 'node:test'
import assert from 'node:assert/strict'
import { BedrockRuntimeClient } from '@aws-sdk/client-bedrock-runtime'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import { respond } from '../server/mate.js'
import { startTrip } from '../src/data.js'
import { rank } from '../src/engine.js'

test('Bedrock can request validated edits but cannot assign scores', async (t) => {
  process.env.BEDROCK_MODEL_ID = 'test-model'
  t.after(() => delete process.env.BEDROCK_MODEL_ID)
  const send = t.mock.method(BedrockRuntimeClient.prototype, 'send', async (command) => {
    assert.equal(command.input.modelId, 'test-model')
    assert.equal(JSON.parse(command.input.messages[0].content[0].text).data.results.length, 14)
    return {
      output: {
        message: {
          content: [{ text: JSON.stringify({ answer: 'Updated.', update: { who: 3, minTemp: 10 } }) }],
        },
      },
    }
  })
  const trip = startTrip(true)
  const result = await respond(trip, 'Dad needs at least ten degrees')
  assert.equal(result.source, 'Amazon Bedrock')
  assert.equal(rank(result.next)[0].id, 'udaipur')
  assert.equal(result.next.members[3].minTemp, 10)
  assert.equal(result.next.members[0].minTemp, null)
  send.mock.mockImplementation(async () => ({
    output: { message: { content: [{ text: '{"answer":"untrusted","update":{"score":100}}' }] } },
  }))
  const rejected = await respond(trip, 'Why Udaipur?')
  assert.equal(rejected.source, 'Local trip rules')
  assert.equal(rejected.next, undefined)
  assert.match(rejected.reply, /Udaipur/)
})
test('DynamoDB adapter stores a copy with seven-day TTL and rejects expired snapshots', async (t) => {
  process.env.TRIPS_TABLE = 'test-table'
  t.after(() => delete process.env.TRIPS_TABLE)
  let row
  t.mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    assert.equal(cmd.input.TableName, 'test-table')
    if (cmd.input.Item) {
      row = cmd.input.Item
      return {}
    }
    assert.equal(cmd.input.Key.id, row.id)
    return { Item: row }
  })
  const { app } = await import('../server/app.js')
  const server = app.listen(0, '127.0.0.1')
  await new Promise((done) => server.once('listening', done))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/api/share'
  const trip = startTrip(true)
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trip),
  })
  const { id } = await response.json()
  assert.notEqual(id, trip.id)
  assert.ok(Math.abs(row.expires - Date.now() / 1000 - 7 * 86400) < 5)
  assert.deepEqual(await (await fetch(url + '/' + id)).json(), trip)
  row.expires = 1
  assert.equal((await fetch(url + '/' + id)).status, 404)
})
