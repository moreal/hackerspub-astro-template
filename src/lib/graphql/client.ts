import { GraphQLClient } from 'graphql-request'
import { getSdk } from './generated/graphql'
import type {
  GetActorWithArticlesQuery,
  GetAccountWithActorQuery,
} from './generated/graphql'
import { siteConfig } from '@/config'

const client = new GraphQLClient(siteConfig.graphqlEndpoint)
const sdk = getSdk(client)

type ArticleNode = NonNullable<
  GetActorWithArticlesQuery['actorByHandle']
>['articles']['edges'][number]['node']

export type Article = ArticleNode & {
  slug: string
  publishedYear: number
  tags: string[]
}

export type Actor = NonNullable<GetActorWithArticlesQuery['actorByHandle']>

export type Account = NonNullable<GetAccountWithActorQuery['accountByUsername']>

const VISIBILITY_LEVELS = {
  NONE: 0,
  DIRECT: 1,
  FOLLOWERS: 2,
  UNLISTED: 3,
  PUBLIC: 4,
} as const

type Visibility = keyof typeof VISIBILITY_LEVELS

function isVisibilityAtLeast(
  articleVisibility: string,
  minimumVisibility: Visibility,
): boolean {
  const articleLevel = VISIBILITY_LEVELS[articleVisibility as Visibility] ?? 0
  const minimumLevel = VISIBILITY_LEVELS[minimumVisibility]
  return articleLevel >= minimumLevel
}

function toArticle(node: ArticleNode): Article | null {
  const { slug, publishedYear, tags } = node
  if (slug == null || publishedYear == null) return null
  return { ...node, slug, publishedYear, tags: tags ?? [] }
}

export async function getAllArticles(
  handle: string,
  minimumVisibility: Visibility = 'PUBLIC',
): Promise<Article[]> {
  const articles: Article[] = []
  let cursor: string | null = null
  let hasNextPage = true

  while (hasNextPage) {
    const response = await sdk.GetActorWithArticles({
      handle,
      after: cursor,
    })

    if (!response.data.actorByHandle) {
      throw new Error(`Actor not found: ${handle}`)
    }

    const edges = response.data.actorByHandle.articles.edges

    for (const edge of edges) {
      const article = toArticle(edge.node)
      if (
        article &&
        isVisibilityAtLeast(article.visibility, minimumVisibility)
      ) {
        articles.push(article)
      }
    }

    hasNextPage = response.data.actorByHandle.articles.pageInfo.hasNextPage
    cursor = response.data.actorByHandle.articles.pageInfo.endCursor ?? null
  }

  return articles.sort(
    (a, b) => new Date(b.published).getTime() - new Date(a.published).getTime(),
  )
}

export async function getActor(handle: string): Promise<Actor> {
  const response = await sdk.GetActorWithArticles({ handle })

  if (!response.data.actorByHandle) {
    throw new Error(`Actor not found: ${handle}`)
  }

  return response.data.actorByHandle
}

export async function getAccount(username: string): Promise<Account> {
  const response = await sdk.GetAccountWithActor({ username })

  if (!response.data.accountByUsername) {
    throw new Error(`Account not found: ${username}`)
  }

  return response.data.accountByUsername
}
