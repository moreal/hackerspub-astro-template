const svg = (body) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${body}</svg>`)}`

export const NOW = '2025-06-15T12:00:00Z'

const richContent = `
<h2>Heading</h2>
<p>A paragraph with <a href="https://example.com">a link</a>, <strong>bold text</strong> and <code>inline code</code>.</p>
<ul><li>First item</li><li>Second item</li></ul>
<pre><code>const answer = 42</code></pre>
<blockquote><p>A quotation.</p></blockquote>
<table><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody><tr><td>One</td><td>1</td></tr></tbody></table>`

export const translatedContents = [
  {
    id: 'content-en',
    language: 'en',
    originalLanguage: null,
    title: 'Hello from the fediverse',
    content: richContent,
    beingTranslated: false,
    published: '2025-06-15T09:00:00Z',
    updated: '2025-06-15T09:00:00Z',
  },
  {
    id: 'content-ko',
    language: 'ko',
    originalLanguage: 'en',
    title: 'Translated title',
    content: '<p>Translated body with <em>emphasis</em> &amp; entities.</p>',
    beingTranslated: false,
    published: '2025-06-14T09:00:00Z',
    updated: '2025-06-14T09:00:00Z',
  },
  {
    id: 'content-ja',
    language: 'ja',
    originalLanguage: 'en',
    title: 'Unfinished translation',
    content: '<p>Must not be shown.</p>',
    beingTranslated: true,
    published: '2025-06-14T09:00:00Z',
    updated: '2025-06-14T09:00:00Z',
  },
]

function article(slug, name, published, overrides = {}) {
  return {
    id: slug,
    name,
    slug,
    publishedYear: new Date(published).getUTCFullYear(),
    published,
    content: `<p>${name} body.</p>`,
    visibility: 'PUBLIC',
    tags: [],
    contents: [],
    reactionGroups: [],
    ...overrides,
  }
}

export const articles = [
  article('seconds', 'Seconds ago', '2025-06-15T11:59:30Z'),
  article('minutes', 'Minutes ago', '2025-06-15T11:45:00Z', {
    tags: ['astro'],
  }),
  article('hello', 'Hello from the fediverse', '2025-06-15T09:00:00Z', {
    tags: ['astro', 'fediverse', 'web'],
    contents: translatedContents,
    reactionGroups: [
      {
        __typename: 'EmojiReactionGroup',
        emoji: '❤️',
        reactors: { totalCount: 3, edges: [] },
      },
      {
        __typename: 'CustomEmojiReactionGroup',
        customEmoji: {
          name: ':square:',
          iri: svg('<rect width="96" height="96" fill="teal"/>'),
        },
        reactors: { totalCount: 1, edges: [] },
      },
    ],
  }),
  article('yesterday', 'Yesterday', '2025-06-14T10:00:00Z'),
  article('months', 'Months ago', '2025-03-10T10:00:00Z', { tags: ['web'] }),
  article('years', 'Years ago', '2022-01-10T10:00:00Z'),
  article('followers-only', 'Must not be listed', '2025-06-01T10:00:00Z', {
    visibility: 'FOLLOWERS',
    tags: ['hidden'],
  }),
]

export const account = {
  id: 'account',
  username: 'visual',
  actor: {
    id: 'actor',
    handle: '@visual@example.com',
    name: 'Visual Tester',
    bio: '<p>Writes about <a href="https://example.com">the web</a>.</p>',
    avatarUrl: svg('<circle cx="48" cy="48" r="48" fill="orange"/>'),
  },
  links: [
    {
      id: 'link-github',
      name: 'GitHub',
      url: 'https://example.com/github',
      handle: '@visual',
      icon: 'GITHUB',
      verified: true,
    },
    {
      id: 'link-home',
      name: 'Homepage',
      url: 'https://example.com',
      handle: null,
      icon: 'WEBSITE',
      verified: false,
    },
  ],
}

const [english, korean, japanese] = translatedContents

/** @type {Record<string, { contents: typeof translatedContents, defaultLanguage?: string, tags?: string[] }>} */
export const articleContentVariants = {
  translated: {
    contents: translatedContents,
    tags: ['astro', 'web'],
  },
  'default-language': {
    contents: translatedContents,
    defaultLanguage: 'ko',
    tags: ['astro'],
  },
  'unknown-default-language': {
    contents: translatedContents,
    defaultLanguage: 'fr',
  },
  single: { contents: [english], tags: [] },
  'single-translation': { contents: [korean] },
  unavailable: { contents: [japanese] },
}
