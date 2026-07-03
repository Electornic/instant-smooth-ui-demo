// document.startViewTransition 래퍼 + 폴백.
// VT 미지원(Firefox cross-doc 등)이면 콜백만 즉시 실행한다.
export function startViewTransition(cb: () => void): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown
  }
  if (typeof doc.startViewTransition !== 'function') {
    cb()
    return
  }
  doc.startViewTransition(cb)
}
