import type { FC } from 'react';

import { Button, Dialog, Switch } from '@components/ui';
import { Conditional } from '@components/utils';

import type { Doc } from '@app-types';

import { useAppTranslation, useToast } from '@hooks/shared';

import { useShareDocMutation } from '@hooks/mutations';

type Props = { doc: Doc; open: boolean; onOpenChange: (isOpen: boolean) => void };

export const ShareDialog: FC<Props> = ({ doc: { id, isShared }, open, onOpenChange }) => {
  const { t } = useAppTranslation('markdown');
  const { toast } = useToast();
  const { mutate, isPending } = useShareDocMutation();
  const address = `${window.location.origin}/shared/${id}`;
  const handleSwitch = (isOn: boolean) =>
    mutate({ id, isShared: isOn }, { onError: () => toast({ title: t('problems.failed'), tone: 'danger' }) });
  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    toast({ title: t('share.copied'), tone: 'success' });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content title={t('share.title')} description={t('share.text')}>
        <label className="text-md flex cursor-pointer items-center justify-between gap-4 py-2 font-medium">
          {t('share.on')}
          <Switch checked={isShared} disabled={isPending} onCheckedChange={handleSwitch} />
        </label>
        <Conditional.If condition={isShared}>
          <div className="flex items-center gap-2">
            <input
              readOnly
              dir="ltr"
              aria-label={t('share.address')}
              value={address}
              onFocus={({ target }) => target.select()}
              className="border-border-strong focus-ring h-10 min-w-0 grow rounded-md border bg-transparent px-3"
            />
            <Button size="lg" onClick={() => void handleCopy()}>
              {t('share.copy')}
            </Button>
          </div>
        </Conditional.If>
      </Dialog.Content>
    </Dialog>
  );
};
