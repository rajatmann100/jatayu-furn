import { type MouseEvent } from 'react';
import { CATALOG } from '../data/catalog';
import { formatPriceINR } from '../utils/units';
import { storeHref, StoreRoute } from '../utils/storeRoute';
import { FinishId } from '../types/product';

interface CatalogHomeProps {
  finish: FinishId;
  onOpen: (id: string) => void;
}

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function CatalogHome({ finish, onOpen }: CatalogHomeProps) {
  return (
    <section>
      <p className="mb-4 font-mono text-[11px] tracking-[0.22em] text-[#78716C] uppercase">Collection</p>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6">
        {CATALOG.map((item) => {
          const route: StoreRoute = { itemId: item.id, tab: 'product', finish };
          const price = formatPriceINR(item.priceINR);
          return (
            <a
              key={item.id}
              href={storeHref(route)}
              onClick={(event) => {
                if (!isPlainClick(event)) return;
                event.preventDefault();
                onOpen(item.id);
              }}
              className="group block text-[#1C1917] outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F3EE]"
              aria-label={`${item.name}, ${price}`}
            >
              <div className="overflow-hidden rounded-2xl bg-[#E7E1D6]">
                <img
                  src={item.photos[0].srcByFinish[finish]}
                  alt=""
                  className="aspect-[16/11] w-full object-cover transition duration-500 motion-safe:group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 px-0.5">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#78716C] uppercase">{item.kind}</p>
                <h2 className="mt-1 font-serif text-3xl leading-none font-medium tracking-tight">{item.name}</h2>
                <p className="mt-2 font-mono text-sm text-[#292524]">{price}</p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
