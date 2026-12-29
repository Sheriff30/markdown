import { type FC, useState } from 'react';

import { Button, Dialog, Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import type { Doc } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { useFormats } from '@views/shell';
import { useVersionsQuery } from '@hooks/queries';
import { cn, diffLines, nearChanges } from '@utils';

import type { DraftState } from './useDraft';

const SIGNS = { same: ' ', added: '+', removed: '−' };

type Props = { doc: Doc; state: DraftState; onClose: () => void };

/** Every save of a page, what is different between it and the page now, and the way back to it. */
const History: FC<Props> = ({ doc: { id, revision }, state, onClose }) => {
  const { t } = useAppTranslation('markdown');
  const formats = useFormats();
  const { data: versions } = useVersionsQuery(id, revision);
  const [picked, setPicked] = useState<number | null>(null);
  const version = versions?.find((each) => each.revision === picked) ?? versions?.at(1) ?? versions?.at(0);

  if (!versions || !version)
    return (
      <div className="flex h-60 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );

  const lines = diffLines(version.content, state.draft.content);
  const isSame = lines.every(({ kind }) => kind === 'same');
  const handleRestore = async () => {
    if (await state.save({ name: version.name, content: version.content })) onClose();
  };
  return (
    <div className="flex min-h-0 gap-5 max-md:flex-col">
      <ol className="flex shrink-0 gap-1 overflow-auto md:max-h-96 md:w-48 md:flex-col">
        {versions.map(({ revision: each, savedAt }) => (
          <li key={each}>
            <button
              type="button"
              aria-current={each === version.revision ? 'true' : undefined}
              onClick={() => setPicked(each)}
              className="version focus-ring"
            >
              {formats.date(savedAt, 'moment')}
            </button>
          </li>
        ))}
      </ol>
      <div className="flex min-w-0 grow flex-col gap-4">
        <p className="text-fg-muted">{t(isSame ? 'history.same' : 'history.legend')}</p>
        <pre dir="auto" tabIndex={0} aria-label={t('history.changes')} className="diff focus-ring max-h-80 overflow-auto">
          {nearChanges(lines).map((line, index) => (
            <span key={index} className={cn('block px-3', `diff-${line?.kind ?? 'gap'}`)}>
              <span aria-hidden>{line ? SIGNS[line.kind] : '⋯'} </span>
              <Conditional.If condition={!!line && line.kind !== 'same'}>
                <span className="sr-only">{t(`history.${line?.kind ?? 'same'}`)}</span>
              </Conditional.If>
              {line?.text}
            </span>
          ))}
        </pre>
        <Button
          tone="accent"
          size="lg"
          disabled={isSame}
          loading={state.isSaving}
          onClick={() => void handleRestore()}
          className="self-start"
        >
          {t('history.restore')}
        </Button>
      </div>
    </div>
  );
};

export const HistoryDialog: FC<Props & { open: boolean }> = ({ open, onClose, ...props }) => {
  const { t } = useAppTranslation('markdown');
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Content title={t('history.title')} description={t('history.text')} className="max-w-4xl">
        <History onClose={onClose} {...props} />
      </Dialog.Content>
    </Dialog>
  );
};
