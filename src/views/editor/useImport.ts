'use client';

import { useNavigate } from 'react-router';

import { useAppTranslation, useToast } from '@hooks/shared';

import { problemOf } from '@api/handlers';
import { CONTENT_MAX, NAME_MAX, NEW_NAME } from '@constants';
import { useMakeDocMutation } from '@hooks/mutations';

/** A new page: an empty one, or one from a file. */
export const useImport = () => {
  const navigate = useNavigate();
  const { t } = useAppTranslation('markdown');
  const { toast } = useToast();
  const { mutateAsync, isPending } = useMakeDocMutation();

  const make = async (name: string, content: string) => {
    try {
      await navigate(`/d/${await mutateAsync({ name, content })}`);
    } catch (error) {
      toast({ title: t(`problems.${problemOf(error)}`), tone: 'danger' });
    }
  };

  return {
    isMaking: isPending,
    makeEmpty: () => make(NEW_NAME, ''),
    makeFrom: async (file: File) => {
      const content = await file.text();
      if (content.length > CONTENT_MAX || content.includes('\u0000')) {
        toast({ title: t('problems.file'), tone: 'danger' });
        return;
      }
      await make(file.name.slice(-NAME_MAX), content);
    },
  };
};
