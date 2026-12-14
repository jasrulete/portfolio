// `preload` is memoised, so a view transition or the intro can fetch the
// chunk ahead of time. Once it has arrived, `lazy` is handed a thenable that
// resolves synchronously, which React reads as already loaded: the first
// render then shows the OS at once instead of suspending for a tick and
// flashing the fallback (under the intro's hand-off, or in the new state a
// view transition captures).
export function chunk<M>(load: () => Promise<M>) {
  let pending: Promise<M> | undefined;
  let loaded: M | undefined;
  const preload = () => (pending ??= load().then((m) => (loaded = m)));
  const forLazy = () =>
    loaded === undefined
      ? preload()
      : ({ then: (resolve: (m: M) => void) => resolve(loaded as M) } as Promise<M>);
  return { preload, forLazy };
}
