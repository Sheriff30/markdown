'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Doc, SaveDocDto } from '@app-types';

import { docsApi } from '@api/handlers';

import { useDocsKey } from '../queries/markdown';

/** Changes one page in the list, without asking for the list again. */
const useDocInList = () => {
  const queryClient = useQueryClient();
  const queryKey = useDocsKey();
  return (id: string, change: Partial<Doc> | null) =>
    queryClient.setQueryData<Doc[]>(queryKey, (docs) =>
      docs?.flatMap((doc) => (doc.id === id ? (change ? [{ ...doc, ...change }] : []) : [doc])),
    );
};

export function useSaveDocMutation() {
  const inList = useDocInList();
  return useMutation({
    mutationFn: docsApi.save,
    onSuccess: (revision, { id, name, content }: SaveDocDto) => inList(id, { name: name.trim(), content, revision }),
  });
}

export function useMakeDocMutation() {
  const queryClient = useQueryClient();
  const queryKey = useDocsKey();
  return useMutation({ mutationFn: docsApi.make, onSuccess: () => queryClient.refetchQueries({ queryKey }) });
}

export function useShareDocMutation() {
  const inList = useDocInList();
  return useMutation({ mutationFn: docsApi.share, onSuccess: (_done, { id, isShared }) => inList(id, { isShared }) });
}

export function useRemoveDocMutation() {
  const inList = useDocInList();
  return useMutation({ mutationFn: docsApi.remove, onSuccess: (_done, id) => inList(id, null) });
}
