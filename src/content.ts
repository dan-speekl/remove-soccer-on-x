/**
 * Remove Soccer on X
 *
 * The "Soccer" card renders a <p> element whose text is exactly "Soccer".
 * The card container sits 7 DOM levels above that <p>. We walk up 7
 * ancestors from each matching <p> and hide that container.
 *
 * We hide (display:none) rather than removeChild() because x.com is a React
 * app: yanking nodes out from under React's reconciler can throw
 * "NotFoundError" and crash the timeline. Hiding is invisible to React yet
 * visually removes the card.
 */

const TARGET_TEXT = 'soccer'

/** How many ancestors above the matching <p> the card container lives. */
const CONTAINER_DEPTH = 7

/** Marker so we never process the same container twice. */
const HIDDEN_ATTR = 'data-remove-soccer-hidden'

function normalize(text: string | null): string {
  return (text ?? '').trim().toLowerCase()
}

/** Ascend `depth` parent elements; returns null if we run off the top. */
function ancestorAt(el: Element, depth: number): Element | null {
  let current: Element | null = el
  for (let i = 0; i < depth && current; i++) {
    current = current.parentElement
  }
  return current
}

function hideContainer(container: Element): void {
  if (container.hasAttribute(HIDDEN_ATTR)) return
  container.setAttribute(HIDDEN_ATTR, 'true')
  ;(container as HTMLElement).style.setProperty('display', 'none', 'important')
}

/** Find every <p> that says "Soccer" and hide its card container. */
function removeSoccerCards(root: ParentNode = document): void {
  const paragraphs = root.querySelectorAll('p')
  for (const p of paragraphs) {
    if (normalize(p.textContent) !== TARGET_TEXT) continue
    const container = ancestorAt(p, CONTAINER_DEPTH)
    if (container) hideContainer(container)
  }
}

/**
 * x.com streams content in as you scroll and re-renders constantly, so a
 * one-shot pass isn't enough. We rescan on every DOM mutation, coalesced
 * into a single pass per animation frame to avoid thrashing.
 */
let scheduled = false
function scheduleScan(): void {
  if (scheduled) return
  scheduled = true
  requestAnimationFrame(() => {
    scheduled = false
    removeSoccerCards()
  })
}

function start(): void {
  removeSoccerCards()

  const observer = new MutationObserver(scheduleScan)
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true })
} else {
  start()
}
