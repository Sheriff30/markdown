import { type ChangeEvent, type FC, useRef } from 'react';

import { Conditional } from '@components/utils';

import type { Doc } from '@app-types';

import { KitLink, THEME_TYPES, useTheme } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { MadeBy, useFormats } from '@views/shell';
import { cn } from '@utils';

import { Mark } from './Mark';
import { useImport } from './useImport';

import { Upload } from 'lucide-react';

type Props = { docs: Doc[]; openId?: string; dirtyId?: string; isOpen: boolean; onPick: () => void };

/** The drawer behind the page, with every document in it. */
export const Drawer: FC<Props> = ({ docs, openId, dirtyId, isOpen, onPick }) => {
  const { t } = useAppTranslation('markdown');
  const formats = useFormats();
  const { theme, setTheme } = useTheme();
  const { makeEmpty, makeFrom, isMaking } = useImport();
  const file = useRef<HTMLInputElement>(null);
  const isLight = theme === THEME_TYPES.LIGHT;

  const handleFile = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const [picked] = target.files ?? [];
    if (picked) void makeFrom(picked);
    target.value = '';
  };

  return (
    <aside id="drawer" aria-label={t('drawer.title')} inert={!isOpen} className="drawer flex w-62.5 shrink-0 flex-col p-6">
      <h2 className="type-label text-steel">{t('drawer.title')}</h2>
      <button type="button" disabled={isMaking} onClick={() => void makeEmpty()} className="flame type-m mt-7 h-10 w-full shrink-0">
        {t('drawer.new')}
      </button>
      <input
        ref={file}
        type="file"
        accept=".md,.markdown,.txt,text/markdown,text/plain"
        hidden
        aria-label={t('drawer.import')}
        onChange={handleFile}
      />
      <button
        type="button"
        disabled={isMaking}
        onClick={() => file.current?.click()}
        className="focus-ring type-s text-steel hover:text-paper mt-3 flex h-6 shrink-0 cursor-pointer items-center justify-center gap-2 transition-colors"
      >
        <Upload aria-hidden className="size-4" />
        {t('drawer.import')}
      </button>
      <ul className="mt-4 min-h-0 grow space-y-6 overflow-y-auto pb-6">
        {docs.map(({ id, name, createdAt }) => (
          <li key={id}>
            <KitLink
              href={`/d/${id}`}
              aria-current={id === openId ? 'page' : undefined}
              onClick={onPick}
              className="group focus-ring flex items-center gap-4"
            >
              <Mark name="document" className="text-paper h-4 w-3.5" />
              <span className="min-w-0">
                <span className="type-s text-steel block">{formats.date(createdAt)}</span>
                <bdi
                  className={cn(
                    'type-m group-hover:text-flame-soft block truncate transition-colors',
                    id === openId ? 'text-flame-soft' : 'text-paper',
                  )}
                >
                  {name}
                  <Conditional.If condition={id === dirtyId}>
                    <span title={t('unsaved')}> •</span>
                  </Conditional.If>
                </bdi>
              </span>
            </KitLink>
          </li>
        ))}
      </ul>
      <button
        type="button"
        role="switch"
        aria-checked={isLight}
        aria-label={t('drawer.light')}
        onClick={() => setTheme(isLight ? THEME_TYPES.DARK : THEME_TYPES.LIGHT)}
        className="focus-ring flex shrink-0 cursor-pointer items-center gap-2.5 self-start rounded-sm"
      >
        <Mark name="dark-mode" className={cn('size-4', isLight ? 'text-ash' : 'text-paper')} />
        <span className="switch-track">
          <span className="switch-thumb" />
        </span>
        <Mark name="light-mode" className={cn('size-4.5', isLight ? 'text-paper' : 'text-ash')} />
      </button>
      <MadeBy className="text-steel mt-4 text-start text-xs" />
    </aside>
  );
};
