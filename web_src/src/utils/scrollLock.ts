import { useEffect } from 'react';

function releaseBodyLock(body: HTMLElement, html: HTMLElement) {
  const savedY = Number(body.dataset.scrollLockY || '0');
  body.style.position = body.dataset.prevPosition || '';
  body.style.top = body.dataset.prevTop || '';
  body.style.left = body.dataset.prevLeft || '';
  body.style.right = body.dataset.prevRight || '';
  body.style.width = body.dataset.prevWidth || '';
  body.style.overflow = body.dataset.prevOverflow || '';
  body.style.overflowY = '';
  html.style.overscrollBehavior = body.dataset.prevHtmlOverscroll || '';

  delete body.dataset.scrollLockCount;
  delete body.dataset.scrollLockY;
  delete body.dataset.prevPosition;
  delete body.dataset.prevTop;
  delete body.dataset.prevLeft;
  delete body.dataset.prevRight;
  delete body.dataset.prevWidth;
  delete body.dataset.prevOverflow;
  delete body.dataset.prevHtmlOverscroll;

  if (Number.isFinite(savedY) && savedY > 0) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
    });
  }
}

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined' || typeof window === 'undefined') return;
    const body = document.body;
    const html = document.documentElement;
    const count = Number(body.dataset.scrollLockCount || '0');

    if (count === 0) {
      const scrollY =
        window.scrollY || window.pageYOffset || html.scrollTop || body.scrollTop || 0;
      body.dataset.scrollLockY = String(scrollY);
      body.dataset.prevPosition = body.style.position || '';
      body.dataset.prevTop = body.style.top || '';
      body.dataset.prevLeft = body.style.left || '';
      body.dataset.prevRight = body.style.right || '';
      body.dataset.prevWidth = body.style.width || '';
      body.dataset.prevOverflow = body.style.overflow || '';
      body.dataset.prevHtmlOverscroll = html.style.overscrollBehavior || '';

      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
      body.style.overflow = 'hidden';
      html.style.overscrollBehavior = 'none';
    }
    body.dataset.scrollLockCount = String(count + 1);

    return () => {
      const current = Number(body.dataset.scrollLockCount || '1');
      const next = Math.max(0, current - 1);
      if (next === 0) {
        releaseBodyLock(body, html);
      } else {
        body.dataset.scrollLockCount = String(next);
      }
    };
  }, [locked]);
}
