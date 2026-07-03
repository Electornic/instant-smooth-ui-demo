import { useStore } from '../store'

// 인자는 '작업 fn' 하나. 지연(latencyMs)과 강제 실패(forceFail)는 store에서 읽는다.
// 호출부에서 delay를 넘기지 않는다: fakeApi(() => commitLike(id))
export function fakeApi<T>(fn: () => T): Promise<T> {
  const { latencyMs, forceFail } = useStore.getState()
  return new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      if (forceFail) reject(new Error('forced failure'))
      else resolve(fn())
    }, latencyMs)
  })
}
