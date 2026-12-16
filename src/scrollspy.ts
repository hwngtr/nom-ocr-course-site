/* Scrollspy for the contents sidebar: marks the section currently in view so
   the reader can jump without scrolling back up. Pure observer — no scroll
   listeners, no layout work. Rebuilds on hash (route) change. */

export const mountScrollSpy = (): void => {
  let observer: IntersectionObserver | null = null
  let retries = 0

  const watch = (): void => {
    observer?.disconnect()
    observer = null
    retries = 0

    const links = new Map<string, Element>()
    document.querySelectorAll('.d-toc-link').forEach((link) => {
      const href = link.getAttribute('href')
      if (href && href.startsWith('#') && !href.startsWith('#/')) links.set(href.slice(1), link)
    })
    const headings = [...document.querySelectorAll('.d-article h2[id]')]
    if (links.size === 0 || headings.length === 0) return

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          links.forEach((link, id) => {
            if (id === entry.target.id) link.setAttribute('aria-current', 'true')
            else link.removeAttribute('aria-current')
          })
        }
      },
      { rootMargin: '-10% 0px -78% 0px', threshold: 0 },
    )
    headings.forEach((heading) => observer?.observe(heading))
  }

  /* The article renders after mount; retry briefly until it exists, then stop. */
  const timer = window.setInterval(() => {
    watch()
    retries += 1
    if (observer || retries > 20) window.clearInterval(timer)
  }, 250)

  window.addEventListener('hashchange', () => {
    window.setTimeout(watch, 350)
  })
}
