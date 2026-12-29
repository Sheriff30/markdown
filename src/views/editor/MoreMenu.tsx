import type { FC } from 'react';

import { DropdownMenu } from '@components/ui';

import type { Doc } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { downloadFile, fileName, toHtmlFile } from '@utils';

import type { DraftState } from './useDraft';

import { Ellipsis, FileCode, FileDown, History, Printer, Share2 } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 text-md [&_svg]:size-4.5';

type Props = { doc?: Doc; state?: DraftState; onShare: () => void; onHistory: () => void };

/** What else can be done with a page: share it, look back, and take it away as a file. */
export const MoreMenu: FC<Props> = ({ state, onShare, onHistory }) => {
  const { t, isRTL } = useAppTranslation('markdown');
  const { name = '', content = '' } = state?.draft ?? {};
  const handleHtml = () => {
    // The page as it is on the screen, whichever pane is showing.
    const body = document.querySelector('.page')?.innerHTML ?? '';
    downloadFile(fileName(name, 'html'), toHtmlFile(name, body, isRTL), 'text/html');
  };
  return (
    <DropdownMenu modal={false}>
      <DropdownMenu.Trigger aria-label={t('more.open')} className="bar-button">
        <Ellipsis aria-hidden className="size-5" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end" sideOffset={10} collisionPadding={12} className="bg-surface w-60 p-2">
        <DropdownMenu.Item onSelect={onShare} className={ITEM}>
          <Share2 aria-hidden />
          {t('more.share')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onSelect={onHistory} className={ITEM}>
          <History aria-hidden />
          {t('more.history')}
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item onSelect={() => downloadFile(fileName(name, 'md'), content, 'text/markdown')} className={ITEM}>
          <FileDown aria-hidden />
          {t('more.markdown')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onSelect={handleHtml} className={ITEM}>
          <FileCode aria-hidden />
          {t('more.html')}
        </DropdownMenu.Item>
        <DropdownMenu.Item onSelect={() => window.print()} className={ITEM}>
          <Printer aria-hidden />
          {t('more.print')}
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
