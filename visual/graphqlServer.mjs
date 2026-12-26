import { createServer } from 'node:http'
import { account, articles } from './fixtures.mjs'

const responses = {
  GetActorWithArticles: {
    actorByHandle: {
      ...account.actor,
      articles: {
        edges: articles.map((node) => ({ cursor: node.id, node })),
        pageInfo: { hasNextPage: false, endCursor: null },
      },
    },
  },
  GetAccountWithActor: { accountByUsername: account },
}

createServer(async (request, response) => {
  response.setHeader('content-type', 'application/json')
  if (request.method !== 'POST') {
    response.end('{}')
    return
  }

  const body = await new Response(request).json()
  response.end(JSON.stringify({ data: responses[body.operationName] }))
}).listen(Number(process.env.PORT), '127.0.0.1')
