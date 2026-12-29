import { type CSSProperties, type FC, type KeyboardEvent, lazy, type PointerEvent, Suspense, useRef, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { CONTENT_MAX } from '@constants';
import { cn, countWords } from '@utils';

import { Mark } from './Mark';
import type { DraftState } from './useDraft';

const Page = lazy(() => import('./Page'));

const [NARROWEST, WIDEST, STEP] = [25, 75, 5];
const within = (share: number) => Math.min(WIDEST, Math.max(NARROWEST, share));

type Props = { state: DraftState };

/** Markdown on one side and its page on the other, or just the page. The line between them can be moved. */
export const Panes: FC<Props> = ({ state: { draft, update } }) => {
  const { t, isRTL } = useAppTranslation('markdown');
  const [isOnlyPage, setIsOnlyPage] = useState(false);
  const [share, setShare] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const page = useRef<HTMLDivElement>(null);
  /** Which side the hand is on: the other one follows, and doesn't answer back. */
  const leader = useRef<'text' | 'page'>('text');

  const follow = (from: HTMLElement | null, to: HTMLElement | null) => {
    if (!from || !to) return;
    const room = from.scrollHeight - from.clientHeight;
    to.scrollTop = room > 0 ? (from.scrollTop / room) * (to.scrollHeight - to.clientHeight) : 0;
  };
  const handleDrag = ({ clientX, buttons, currentTarget, pointerId }: PointerEvent<HTMLDivElement>) => {
    if (buttons !== 1 || !frame.current) return;
    currentTarget.setPointerCapture(pointerId);
    const { left, width } = frame.current.getBoundingClientRect();
    const across = ((clientX - left) / width) * 100;
    setShare(within(isRTL ? 100 - across : across));
  };
  const handleKey = ({ key }: KeyboardEvent) => {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
    const isWider = (key === 'ArrowRight') !== isRTL;
    setShare((then) => within(then + (isWider ? STEP : -STEP)));
  };

  const eye = (
    <button
      type="button"
      aria-label={t(isOnlyPage ? 'showText' : 'hideText')}
      aria-pressed={isOnlyPage}
      onClick={() => setIsOnlyPage(!isOnlyPage)}
      className="eye focus-ring"
    >
      <Mark name={isOnlyPage ? 'hide-preview' : 'show-preview'} className="h-3 w-4" />
    </button>
  );

  return (
    <main
      id="main"
      ref={frame}
      tabIndex={-1}
      style={{ '--share': `${share}%` } as CSSProperties}
      className="panes flex min-h-0 grow outline-none"
    >
      <section aria-label={t('markdown')} hidden={isOnlyPage} className="pane-text flex min-w-0 flex-col max-md:w-full">
        <div className="pane-title">
          <h2 className="type-label">{t('markdown')}</h2>
          <span className="type-s ms-auto">{t('words', { count: countWords(draft.content) })}</span>
          <span className="flex md:hidden">{eye}</span>
        </div>
        <textarea
          ref={area}
          dir="auto"
          aria-label={t('markdown')}
          maxLength={CONTENT_MAX}
          value={draft.content}
          onChange={({ target }) => update({ content: target.value })}
          onPointerEnter={() => (leader.current = 'text')}
          onFocus={() => (leader.current = 'text')}
          onScroll={() => leader.current === 'text' && follow(area.current, page.current)}
          className="type-code min-h-0 w-full grow resize-none bg-transparent px-4 py-3 outline-none"
        />
      </section>
      <Conditional.If condition={!isOnlyPage}>
        <div
          role="separator"
          tabIndex={0}
          aria-label={t('divide')}
          aria-orientation="vertical"
          aria-valuemin={NARROWEST}
          aria-valuemax={WIDEST}
          aria-valuenow={Math.round(share)}
          onPointerDown={handleDrag}
          onPointerMove={handleDrag}
          onKeyDown={handleKey}
          onDoubleClick={() => setShare(50)}
          className="divide focus-ring max-md:hidden"
        />
      </Conditional.If>
      <section aria-label={t('preview')} className={cn('pane-page flex min-w-0 grow flex-col', !isOnlyPage && 'max-md:hidden')}>
        <div className="pane-title">
          <h2 className="type-label">{t('preview')}</h2>
          <span className="ms-auto flex">{eye}</span>
        </div>
        <div
          ref={page}
          onPointerEnter={() => (leader.current = 'page')}
          onScroll={() => leader.current === 'page' && follow(page.current, area.current)}
          className="page-room min-h-0 grow overflow-y-auto"
        >
          <Suspense>
            <Page className={cn('px-5 py-6', isOnlyPage && 'mx-auto max-w-2xl md:px-0')}>{draft.content}</Page>
          </Suspense>
        </div>
      </section>
    </main>
  );
};
