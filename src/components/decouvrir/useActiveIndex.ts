'use client';

import { useEffect, useRef, useState } from 'react';

// Renvoie l'index de l'élément qui croise la bande centrale de l'écran.
export function useActiveIndex<T extends HTMLElement>(count: number) {
  const itemRefs = useRef<(T | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (observed) => {
        for (const entry of observed) {
          if (!entry.isIntersecting) continue;
          const index = itemRefs.current.indexOf(entry.target as T);
          if (index !== -1) setActiveIndex(index);
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );

    itemRefs.current.slice(0, count).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [count]);

  const setItemRef = (index: number) => (node: T | null) => {
    itemRefs.current[index] = node;
  };

  return { activeIndex, setItemRef };
}
