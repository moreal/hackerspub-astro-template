import { createMemo, createSignal, For, Show } from 'solid-js'

interface ArticleContentItem {
  id: string
  language: string
  originalLanguage?: string | null
  title: string
  content: string
  beingTranslated: boolean
  published: string
}

interface ArticleContentProps {
  contents: ArticleContentItem[]
  defaultLanguage?: string
  tags?: string[]
}

export function ArticleContent(props: ArticleContentProps) {
  const [selectedLanguage, setSelectedLanguage] = createSignal<string>()

  const availableContents = createMemo(() =>
    props.contents.filter((c) => !c.beingTranslated),
  )

  const selectedContent = createMemo(() => {
    const language = selectedLanguage() ?? props.defaultLanguage
    return (
      availableContents().find((c) => c.language === language) ||
      availableContents()[0]
    )
  })

  return (
    <Show when={selectedContent()} fallback={<div>No content available</div>}>
      {(content) => (
        <div>
          <Show when={availableContents().length > 1}>
            <div class="mb-6 flex items-center gap-3">
              <label
                for="language-select"
                class="text-sm font-medium text-gray-700"
              >
                Language:
              </label>
              <select
                id="language-select"
                value={content().language}
                onChange={(e) => setSelectedLanguage(e.currentTarget.value)}
                class="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <For each={availableContents()}>
                  {(item) => (
                    <option value={item.language}>
                      {item.language}
                      {!item.originalLanguage && ' (Original)'}
                    </option>
                  )}
                </For>
              </select>
              <Show when={content().originalLanguage}>
                <span class="text-xs text-gray-500">
                  Translated from {content().originalLanguage}
                </span>
              </Show>
            </div>
          </Show>

          <h1 class="text-4xl font-bold mb-3">{content().title}</h1>

          <div class="mb-6 flex items-center gap-3 text-sm text-gray-600">
            <time datetime={content().published}>
              {new Date(content().published).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
            <Show when={props.tags?.length}>
              <span class="text-gray-400">•</span>
              <div class="flex flex-wrap gap-2">
                <For each={props.tags}>
                  {(tag) => (
                    <a
                      href={`${import.meta.env.BASE_URL}/tag/${tag}`}
                      class="text-blue-600 hover:underline"
                    >
                      #{tag}
                    </a>
                  )}
                </For>
              </div>
            </Show>
          </div>

          <div
            class="prose prose-slate max-w-none mb-8 mt-6"
            innerHTML={content().content}
          />
        </div>
      )}
    </Show>
  )
}
