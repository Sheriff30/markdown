import type { FC } from 'react';
import { useNavigate } from 'react-router';

import { Dialog } from '@components/ui';

import type { Doc } from '@app-types';

import { useAppTranslation, useToast } from '@hooks/shared';

import { useRemoveDocMutation } from '@hooks/mutations';

type Props = { doc: Doc; open: boolean; onOpenChange: (isOpen: boolean) => void };

export const DeleteDialog: FC<Props> = ({ doc, open, onOpenChange }) => {
  const navigate = useNavigate();
  const { t } = useAppTranslation('markdown');
  const { toast } = useToast();
  const { mutate, isPending } = useRemoveDocMutation();
  const handleDelete = () =>
    mutate(doc.id, {
      onSuccess: () => {
        onOpenChange(false);
        void navigate('/', { replace: true });
      },
      onError: () => toast({ title: t('problems.failed'), tone: 'danger' }),
    });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        size="sm"
        title={<span className="type-h4">{t('delete.title')}</span>}
        description={<span className="type-page text-fg-muted">{t('delete.text', { name: doc.name })}</span>}
        className="p-6"
      >
        <button type="button" disabled={isPending} onClick={handleDelete} className="flame type-m h-10 w-full">
          {t('delete.confirm')}
        </button>
      </Dialog.Content>
    </Dialog>
  );
};
