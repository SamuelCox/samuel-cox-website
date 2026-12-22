import { createSignal, onCleanup, onMount } from 'solid-js'
import type { JSX } from 'solid-js'
import Blog from './Blog'

function currentPage() {
  const path = window.location.pathname.replace(/\/(?:index\.html)?$/, '')
  return path === '/about' ? 'About me' : path === '/blog' ? 'Blog' : 'Samuel Cox'
}

export default function App() {
  const [page, setPage] = createSignal(currentPage())
  let heading!: HTMLHeadingElement

  function updatePage() {
    const nextPage = currentPage()
    setPage(nextPage)
    document.title = nextPage === 'Samuel Cox' ? nextPage : `${nextPage} | Samuel Cox`
  }

  onMount(() => {
    window.addEventListener('popstate', updatePage)
    onCleanup(() => window.removeEventListener('popstate', updatePage))
  })

  const navigate: JSX.EventHandler<HTMLAnchorElement, MouseEvent> = (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    const destination = event.currentTarget.pathname
    if (destination === window.location.pathname) return

    window.history.pushState(null, '', destination)
    updatePage()
    heading.focus({ preventScroll: true })
  }

  return (
    <main class="night-scene">
      <div class="display">
        <h1 ref={heading} tabindex={-1}>{page() === 'Samuel Cox' ? <>Samuel <span>Cox</span></> : page()}</h1>
        <nav aria-label="Main navigation">
          <a href="/" onClick={navigate} aria-current={page() === 'Samuel Cox' ? 'page' : undefined}>Home</a>
          <a href="/about/" onClick={navigate} aria-current={page() === 'About me' ? 'page' : undefined}>About me</a>
          <a href="/blog/" onClick={navigate} aria-current={page() === 'Blog' ? 'page' : undefined}>Blog</a>
        </nav>
        <div class="page-copy">
          <div class="about-copy" classList={{ 'is-inactive': page() !== 'About me' }}>
            <p>Hi, I'm Samuel Cox, a Senior Software Engineer at Cenosco.</p>
            <p>
              I specialise in cloud native &amp; event driven architecture, distributed systems, and Opensearch.
              {' '}I'm a maintainer of <a href="https://github.com/opensearch-project/opensearch-net">opensearch-net</a>
            </p>
          </div>
          {page() === 'Blog' && <Blog />}
        </div>
      </div>
      <div class="skyline" aria-hidden="true">
        <div class="moon" />
        <div class="shard" />
        <div class="tower-bridge" />
        <div class="north-bank" />
        <div class="southwark-riverfront" />
        <div class="riverside-offices" />
        <div class="london-bridge">
          <div class="bridge-lamps" />
        </div>
      </div>
    </main>
  )
}
