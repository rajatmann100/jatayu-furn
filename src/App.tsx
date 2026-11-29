import React, { useEffect, useState } from 'react';
import { ArrowLeft, Instagram } from 'lucide-react';
import { getCatalogItem, getItemParts } from './data/catalog';
import { CatalogHome } from './components/CatalogHome';
import { FinishToggle } from './components/FinishToggle';
import { ItemDetail } from './components/ItemDetail';
import { readStoreRoute, storeHref, StoreRoute, writeStoreRoute } from './utils/storeRoute';

function isPlainClick(event: React.MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<StoreRoute>(() =>
    typeof window === 'undefined'
      ? { itemId: null, tab: 'product', finish: 'light' }
      : readStoreRoute()
  );
  const [renderStatus, setRenderStatus] = useState<string | null>(null);

  useEffect(() => {
    const onPop = () => setRoute(readStoreRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('captureRenders') === '1') {
      setRenderStatus('Starting studio render pass...');
      import('./three/studioPhotoRenderer').then(({ generateAllStudioRenders }) => {
        generateAllStudioRenders((msg) => setRenderStatus(msg))
          .then((files) => setRenderStatus(`DONE: Saved ${files.length} studio renders`))
          .catch((err) => setRenderStatus(`ERROR: ${String(err)}`));
      });
    } else if (params.get('capturePartRenders') === '1') {
      setRenderStatus('Starting part renders pass...');
      import('./three/partPhotoRenderer').then(({ generateAllPartStudioRenders }) => {
        generateAllPartStudioRenders((msg) => setRenderStatus(msg))
          .then((count) => setRenderStatus(`DONE: Saved ${count} part renders`))
          .catch((err) => setRenderStatus(`ERROR: ${String(err)}`));
      });
    }
  }, []);

  const item = getCatalogItem(route.itemId);
  const parts = item ? getItemParts(item) : [];

  useEffect(() => {
    document.title = item ? `${item.name} — Jatayu` : 'Jatayu';
  }, [item]);

  const go = (next: StoreRoute, mode: 'push' | 'replace') => {
    const itemChanged = next.itemId !== route.itemId;
    const tabChanged = next.tab !== route.tab;
    writeStoreRoute(next, mode);
    setRoute(next);
    if (itemChanged || tabChanged) window.scrollTo(0, 0);
  };

  if (renderStatus) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#1C1917] p-8 text-[#FAF8F4]">
        <p className="font-mono text-xs tracking-widest text-[#A8A29E] uppercase">Jatayu</p>
        <h1 className="mt-2 font-serif text-3xl" data-testid="render-status">
          {renderStatus}
        </h1>
      </div>
    );
  }

  const homeRoute: StoreRoute = { itemId: null, tab: 'product', finish: route.finish };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EE] text-[#1C1917]">
      <header className="sticky top-0 z-30 border-b border-[#E5DFD5] bg-[#F6F3EE]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {item && (
              <a
                href={storeHref(homeRoute)}
                aria-label="Collection"
                onClick={(event) => {
                  if (!isPlainClick(event)) return;
                  event.preventDefault();
                  go(homeRoute, 'push');
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1C1917] hover:bg-[#EAE4DA]"
              >
                <ArrowLeft className="h-4 w-4" />
              </a>
            )}
            <a
              href={storeHref(homeRoute)}
              onClick={(event) => {
                if (!isPlainClick(event)) return;
                event.preventDefault();
                if (item) go(homeRoute, 'push');
              }}
              className="flex items-center gap-2.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F4]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6" aria-hidden>
                  <path d="M3 9.5L12 14L21 9.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M6.5 14L12 17L17.5 14" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="12" y1="6" x2="12" y2="19" strokeLinecap="round" />
                </svg>
              </span>
              <span className="font-serif text-xl leading-none font-semibold tracking-[0.16em] uppercase">Jatayu</span>
            </a>
          </div>
          <FinishToggle
            finish={route.finish}
            onChange={(finish) => go({ ...route, finish }, 'replace')}
          />
        </div>
        {item && (
          <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
            <div className="grid max-w-sm grid-cols-2 gap-1 rounded-full bg-[#E7E1D6] p-1" role="tablist" aria-label={item.name}>
              {(['product', 'parts'] as const).map((tab) => {
                const selected = route.tab === tab;
                const next: StoreRoute = { itemId: item.id, tab, finish: route.finish };
                return (
                  <a
                    key={tab}
                    href={storeHref(next)}
                    role="tab"
                    aria-selected={selected}
                    onClick={(event) => {
                      if (!isPlainClick(event)) return;
                      event.preventDefault();
                      if (!selected) go(next, 'push');
                    }}
                    className={`rounded-full py-1.5 text-center text-sm font-medium transition ${
                      selected ? 'bg-[#1C1917] text-[#FAF8F4]' : 'text-[#57534E]'
                    }`}
                  >
                    {tab === 'product' ? 'Product' : 'Parts'}
                    {tab === 'parts' && (
                      <span className={`ml-1.5 font-mono text-[10px] ${selected ? 'text-[#D6D3D1]' : 'text-[#78716C]'}`}>
                        {parts.length}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {item ? (
          <ItemDetail
            key={item.id}
            item={item}
            parts={parts}
            finish={route.finish}
            tab={route.tab}
            onFinish={(finish) => go({ ...route, finish }, 'replace')}
          />
        ) : (
          <CatalogHome finish={route.finish} onOpen={(id) => go({ itemId: id, tab: 'product', finish: route.finish }, 'push')} />
        )}
      </main>

      <footer className="mt-8 border-t border-[#E5DFD5]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[#78716C] uppercase">Jatayu · India</p>
          <a
            href="https://instagram.com/jatayu.furn"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="text-[#1C1917]"
          >
            <Instagram className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
