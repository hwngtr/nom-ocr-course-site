/* Contents sidebar toggle (PDF-viewer pattern): the panel is fixed and pushes
   the page when open; hiding it hands the full width back to the article.
   State lives on <html class="d-toc-hidden"> so CSS owns the layout and this
   module only owns the click + persistence. */

const KEY = 'nomocr-toc'

const sync = (): void => {
  const hidden = document.documentElement.classList.contains('d-toc-hidden')
  document.querySelectorAll('.d-toc-toggle').forEach((button) => {
    button.setAttribute('aria-expanded', String(!hidden))
  })
}

export const mountTocToggle = (): void => {
  document.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof Element) || !target.closest('.d-toc-toggle')) return
    const hidden = document.documentElement.classList.toggle('d-toc-hidden')
    try {
      localStorage.setItem(KEY, hidden ? 'hidden' : 'open')
    } catch {
      /* private mode: state still toggles for this visit */
    }
    sync()
  })
  sync()
}
