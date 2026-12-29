import { type DragEvent, type FC, useEffect, useEffectEvent, useState } from 'react';

import type { Doc } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { Bar } from './Bar';
import { DeleteDialog } from './DeleteDialog';
import { Drawer } from './Drawer';
import { HistoryDialog } from './HistoryDialog';
import { Panes } from './Panes';
import { ShareDialog } from './ShareDialog';
import { useDraft } from './useDraft';
import { useImport } from './useImport';

type Panel = 'delete' | 'share' | 'history' | null;
type Props = { doc: Doc; docs: Doc[]; isDrawerOpen: boolean; onDrawer: (isOpen: boolean) => void };

/** One document, open. A new one gets a new screen (its key is the document's id). */
export const EditorScreen: FC<Props> = ({ doc, docs, isDrawerOpen, onDrawer }) => {
  const { t } = useAppTranslation('markdown');
  const state = useDraft(doc);
  const { makeFrom } = useImport();
  const [panel, setPanel] = useState<Panel>(null);
  const [isOver, setIsOver] = useState(false);

  const saveNow = useEffectEvent(() => {
    if (state.isDirty && !state.isSaving) void state.save();
  });
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      saveNow();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleOver = (event: DragEvent) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setIsOver(true);
  };
  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    const [file] = event.dataTransfer.files;
    if (file) void makeFrom(file);
  };
  const close = () => setPanel(null);

  return (
    <div
      data-open={isDrawerOpen}
      data-over={isOver}
      data-hint={t('drop')}
      onDragOver={handleOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      className="desk flex h-dvh overflow-hidden"
    >
      <Drawer
        docs={docs}
        openId={doc.id}
        dirtyId={state.isDirty ? doc.id : undefined}
        isOpen={isDrawerOpen}
        onPick={() => onDrawer(false)}
      />
      <div className="flex w-screen shrink-0 flex-col">
        <Bar
          doc={doc}
          state={state}
          isDrawerOpen={isDrawerOpen}
          onDrawer={() => onDrawer(!isDrawerOpen)}
          onDelete={() => setPanel('delete')}
          onShare={() => setPanel('share')}
          onHistory={() => setPanel('history')}
        />
        <Panes state={state} />
      </div>
      <DeleteDialog doc={doc} open={panel === 'delete'} onOpenChange={close} />
      <ShareDialog doc={doc} open={panel === 'share'} onOpenChange={close} />
      <HistoryDialog doc={doc} state={state} open={panel === 'history'} onClose={close} />
    </div>
  );
};
