import { useParams } from 'react-router';

import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { Brand, MadeBy, useFormats } from '@views/shell';
import Page from '@views/editor/Page';
import { useSharedDocQuery } from '@hooks/queries';
import { NotFound } from '@routes/RoutePlaceholders';

/** A page somebody shared: only to read. */
function SharedPage() {
  const { id = '' } = useParams();
  const { t } = useAppTranslation('markdown');
  const formats = useFormats();
  const { data: doc, isPending } = useSharedDocQuery(id);

  if (!isPending && !doc) return <NotFound />;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bar flex h-14 items-center justify-between px-4 md:h-18 md:px-6">
        <KitLink href="/" className="focus-ring">
          <Brand />
        </KitLink>
        <KitLink href="/" className="flame type-m flex h-9.5 items-center px-4">
          {t('shared.yours')}
        </KitLink>
      </header>
      <main id="main" className="mx-auto w-full max-w-2xl grow px-5 py-10">
        <Conditional>
          <Conditional.If condition={isPending}>
            <Spinner size="lg" className="mx-auto" />
          </Conditional.If>
          <Conditional.Else>
            <p className="type-s text-fg-muted mb-8">
              <bdi>{doc?.name}</bdi>, {t('shared.saved', { date: formats.date(doc?.updatedAt ?? 0) })}
            </p>
            <Page>{doc?.content ?? ''}</Page>
          </Conditional.Else>
        </Conditional>
      </main>
      <MadeBy className="pb-6" />
    </div>
  );
}

export default SharedPage;
