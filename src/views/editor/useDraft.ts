'use client';

import { useEffect, useState } from 'react';

import type { Doc } from '@app-types';

import { useAppTranslation, useToast } from '@hooks/shared';

import { problemOf } from '@api/handlers';
import { NEW_NAME } from '@constants';
import { useSaveDocMutation } from '@hooks/mutations';
import { getPersistentData, persistData } from '@utils';

type Draft = Pick<Doc, 'name' | 'content' | 'revision'>;
const keyOf = (id: string) => `markdown-draft:${id}`;

/**
 * A page while somebody writes on it. What isn't saved yet stays in the browser, so a closed tab loses nothing, and
 * it remembers which revision it started from, so that saving never writes over somebody else's.
 */
export const useDraft = (doc: Doc) => {
  const { t } = useAppTranslation('markdown');
  const { toast } = useToast();
  const { mutateAsync, isPending } = useSaveDocMutation();
  const [draft, setDraft] = useState<Draft>(() => getPersistentData<Draft>(keyOf(doc.id)) ?? doc);
  const isDirty = draft.name !== doc.name || draft.content !== doc.content;

  useEffect(() => {
    try {
      if (isDirty) persistData(keyOf(doc.id), draft);
      else localStorage.removeItem(keyOf(doc.id));
    } catch {
      // Storage blocked or full: the draft lasts as long as the page is open.
    }
  }, [doc.id, draft, isDirty]);

  const save = async (over?: Partial<Draft>) => {
    const wanted = { ...draft, ...over };
    const name = wanted.name.trim() || NEW_NAME;
    try {
      const revision = await mutateAsync({ ...wanted, id: doc.id, name });
      setDraft((then) => ({ ...(over ? wanted : then), name: over || then.name === wanted.name ? name : then.name, revision }));
      return true;
    } catch (error) {
      toast({ title: t(`problems.${problemOf(error)}`), tone: 'danger' });
      return false;
    }
  };

  return {
    draft,
    isDirty,
    isSaving: isPending,
    update: (change: Partial<Draft>) => setDraft((then) => ({ ...then, ...change })),
    save,
    /** Lets go of what was written here, and takes what is saved. */
    discard: () => setDraft(doc),
  };
};
export type DraftState = ReturnType<typeof useDraft>;
