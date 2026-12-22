import { createResource, createSignal, For, Show } from 'solid-js'

type BlogSummary = { id: string; title: string }
type BlogPost = BlogSummary & { bodyHtml: string }
type BlogList = { items: BlogSummary[] }

const configuredApiUrl: unknown = import.meta.env.VITE_BLOG_API_URL
const apiBase = typeof configuredApiUrl === 'string' ? configuredApiUrl.replace(/\/$/, '') : ''

async function readJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json() as Promise<T>
}

export default function Blog() {
  const [archive] = createResource(async () => {
    try {
      return await readJson<BlogList>(`${apiBase}/api/v1/blogs`)
    } catch {
      return undefined
    }
  })
  const [query, setQuery] = createSignal('')
  const [items, setItems] = createSignal<BlogSummary[]>([])
  const [post, setPost] = createSignal<BlogPost>()
  const [busy, setBusy] = createSignal(false)
  const [hasSearched, setHasSearched] = createSignal(false)
  const [error, setError] = createSignal('')

  async function search(event: SubmitEvent) {
    event.preventDefault()
    const term = query().trim()
    if (!term || busy()) return

    setBusy(true)
    setHasSearched(true)
    setError('')
    setPost(undefined)
    setItems([])
    try {
      const result = await readJson<BlogList>(
        `${apiBase}/api/v1/blogs/search?q=${encodeURIComponent(term)}`,
      )
      setItems(result.items)
    } catch {
      setError('Search is unavailable right now. Please try again shortly.')
    } finally {
      setBusy(false)
    }
  }

  async function openPost(item: BlogSummary) {
    if (busy()) return
    setBusy(true)
    setError('')
    try {
      setPost(await readJson<BlogPost>(`${apiBase}/api/v1/blogs/${encodeURIComponent(item.id)}`))
    } catch {
      setError('This post could not be loaded. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section class="blog" aria-label="Blog">
      <Show when={!post()} fallback={
        <article class="blog-post">
          <button class="blog-back" type="button" onClick={() => setPost(undefined)}>
            &#8592; Back to posts
          </button>
          <h2>{post()?.title}</h2>
          {/* The blog service sanitizes BodyHtml before storing and serving it. */}
          {/* eslint-disable-next-line solid/no-innerhtml */}
          <div class="blog-body" innerHTML={post()?.bodyHtml} />
        </article>
      }>
        <p class="blog-intro">Notes on search, distributed systems, and building software.</p>
        <form class="blog-search" onSubmit={(event) => { void search(event) }} role="search">
          <label for="blog-query">Search posts</label>
          <div class="blog-search-row">
            <input
              id="blog-query"
              type="search"
              value={query()}
              onInput={(event) => setQuery(event.currentTarget.value)}
              placeholder={'Try "OpenSearch"'}
              required
            />
            <button type="submit" disabled={busy()}>Search</button>
          </div>
        </form>
        <Show when={error()}><p class="blog-message" role="alert">{error()}</p></Show>
        <Show when={!hasSearched() && !archive()?.items.length}>
          <p class="blog-message" role="status">
            {archive.loading ? 'Loading posts…' : archive() ? 'No posts yet.' : 'The post list is unavailable.'}
          </p>
        </Show>
        <Show when={hasSearched() && !error() && items().length === 0}>
          <p class="blog-message">{busy() ? 'Searching posts...' : 'No matching posts. Try another search.'}</p>
        </Show>
        <Show when={hasSearched()}>
          <button class="blog-back" type="button" disabled={busy()} onClick={() => {
            setHasSearched(false)
            setQuery('')
            setError('')
          }}>Browse posts</button>
        </Show>
        <ul class="blog-results" aria-label={hasSearched() ? 'Search results' : 'Blog posts'}>
          <For each={hasSearched() ? items() : archive()?.items}>{(item) => (
            <li>
              <button type="button" class="blog-result" disabled={busy()} onClick={() => { void openPost(item) }}>
                {item.title}
              </button>
            </li>
          )}</For>
        </ul>
      </Show>
    </section>
  )
}
