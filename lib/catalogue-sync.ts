/** Coalesces revisions while a visitor is typing or a modal is open. */
export function createCatalogueSync(refresh: () => void, canRefresh: () => boolean) {
  let revision = '';
  let pending = false;
  return {
    observe(next: unknown) {
      if (typeof next !== 'string' || !/^[a-f0-9]{64}$/.test(next) || next === revision) return;
      revision = next; pending = true;
    },
    flush() { if (pending && canRefresh()) { pending = false; refresh(); } },
  };
}
