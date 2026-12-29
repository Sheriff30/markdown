import type { ChangeEvent, FC } from 'react';

import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import type { Doc } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { AccountMenu, Brand } from '@views/shell';
import { NAME_MAX } from '@constants';

import { Mark } from './Mark';
import { MoreMenu } from './MoreMenu';
import type { DraftState } from './useDraft';

type Props = {
  doc?: Doc;
  state?: DraftState;
  isDrawerOpen: boolean;
  onDrawer: () => void;
  onDelete: () => void;
  onShare: () => void;
  onHistory: () => void;
};

/** The dark bar: the drawer, the document's name, and what can be done with it. */
export const Bar: FC<Props> = ({ doc, state, isDrawerOpen, onDrawer, onDelete, onShare, onHistory }) => {
  const { t } = useAppTranslation('markdown');
  const handleName = ({ target }: ChangeEvent<HTMLInputElement>) => state?.update({ name: target.value });

  return (
    <header className="bar flex h-14 shrink-0 items-center md:h-18">
      <h1 className="sr-only">{doc?.name ?? t('markdown')}</h1>
      <button
        type="button"
        aria-label={t(isDrawerOpen ? 'drawer.close' : 'drawer.open')}
        aria-expanded={isDrawerOpen}
        aria-controls="drawer"
        onClick={onDrawer}
        className="menu-button size-14 shrink-0 md:size-18"
      >
        <Mark name={isDrawerOpen ? 'close' : 'menu'} className="h-3.5 w-5.75 md:h-6 md:w-7.5" />
      </button>
      <div className="ms-6 hidden h-10 items-center border-e pe-6 lg:flex">
        <Brand />
      </div>
      <Conditional.If condition={!!doc && !!state}>
        <label className="ms-6 flex min-w-0 grow items-center gap-4 max-md:ms-4">
          <Mark name="document" className="text-paper h-4 w-3.5" />
          <span className="min-w-0 grow">
            <span className="type-s text-steel mb-0.5 block max-md:sr-only">{t('name')}</span>
            <input
              dir="auto"
              maxLength={NAME_MAX}
              spellCheck={false}
              autoComplete="off"
              value={state?.draft.name ?? ''}
              onChange={handleName}
              className="name-input type-m w-full max-w-80 rtl:text-right"
            />
          </span>
        </label>
        <div className="flex shrink-0 items-center gap-1 pe-2 md:gap-2 md:pe-4">
          <Conditional.If condition={!!state?.isDirty}>
            <span className="type-s text-steel me-1 max-lg:sr-only">{t('unsaved')}</span>
          </Conditional.If>
          <button type="button" aria-label={t('delete.open')} onClick={onDelete} className="bar-button">
            <Mark name="delete" className="h-5 w-4.5" />
          </button>
          <MoreMenu doc={doc} state={state} onShare={onShare} onHistory={onHistory} />
          <AccountMenu isCompact className="bar-button" />
          <button
            type="button"
            disabled={!state?.isDirty || state.isSaving}
            onClick={() => void state?.save()}
            className="flame type-m ms-1 flex h-9 items-center justify-center gap-2 px-2.5 md:h-9.5 md:px-4"
          >
            <Conditional>
              <Conditional.If condition={!!state?.isSaving}>
                <Spinner size="sm" />
              </Conditional.If>
              <Conditional.Else>
                <Mark name="save" className="size-4" />
              </Conditional.Else>
            </Conditional>
            <span className="max-md:sr-only">{t('save')}</span>
          </button>
        </div>
      </Conditional.If>
      <Conditional.If condition={!doc}>
        <div className="ms-auto pe-4">
          <AccountMenu isCompact className="bar-button" />
        </div>
      </Conditional.If>
    </header>
  );
};
