'use client';

import { useQuery } from '@tanstack/react-query';

import { useAppTranslation, useAuth } from '@hooks/shared';

import { docsApi } from '@api/handlers';
import { LANGUAGES } from '@constants';

/** Each person's pages under a key of their own, so they never mix. */
export const useDocsKey = () => ['docs', useAuth().currentUser?.userId ?? 'guest'];

export const useDocsQuery = () => {
  const { isRTL } = useAppTranslation('markdown');
  const queryKey = useDocsKey();
  return useQuery({ queryKey, queryFn: () => docsApi.list(isRTL ? LANGUAGES.AR : LANGUAGES.EN), staleTime: Infinity });
};

export const useVersionsQuery = (id: string, revision: number) =>
  useQuery({ queryKey: ['versions', id, revision], queryFn: () => docsApi.versions(id) });

export const useSharedDocQuery = (id: string) => useQuery({ queryKey: ['shared', id], queryFn: () => docsApi.readShared(id) });
