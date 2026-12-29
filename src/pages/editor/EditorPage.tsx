import { useState } from 'react';
import { Navigate, useParams } from 'react-router';

import { Button, Spinner } from '@components/ui';
import { EmptyState } from '@components/shared';
import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { Bar, Drawer, EditorScreen } from '@views/editor';
import { useDocsQuery } from '@hooks/queries';

/** The editor, with the document in the address, or the last one. */
function EditorPage() {
  const { id } = useParams();
  const { t } = useAppTranslation('markdown');
  const { data: docs, isError, refetch } = useDocsQuery();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const doc = id ? docs?.find((each) => each.id === id) : docs?.at(-1);

  if (docs && id && !doc) return <Navigate to="/" replace />;
  if (docs && doc) return <EditorScreen key={doc.id} doc={doc} docs={docs} isDrawerOpen={isDrawerOpen} onDrawer={setIsDrawerOpen} />;

  const nothing = () => {};
  return (
    <div data-open={isDrawerOpen} className="desk flex h-dvh overflow-hidden">
      <Drawer docs={docs ?? []} isOpen={isDrawerOpen} onPick={nothing} />
      <div className="flex w-screen shrink-0 flex-col">
        <Bar
          isDrawerOpen={isDrawerOpen}
          onDrawer={() => setIsDrawerOpen(!isDrawerOpen)}
          onDelete={nothing}
          onShare={nothing}
          onHistory={nothing}
        />
        <main id="main" className="flex grow items-center justify-center p-6">
          <Conditional>
            <Conditional.If condition={!!docs || isError}>
              <EmptyState kind={isError ? 'error' : 'first-use'} titleAs="h2" title={t(isError ? 'problems.failed' : 'empty')}>
                <EmptyState.Actions>
                  <Button onClick={() => (isError ? void refetch() : setIsDrawerOpen(true))}>{t(isError ? 'retry' : 'drawer.open')}</Button>
                </EmptyState.Actions>
              </EmptyState>
            </Conditional.If>
            <Conditional.Else>
              <Spinner size="lg" />
            </Conditional.Else>
          </Conditional>
        </main>
      </div>
    </div>
  );
}

export default EditorPage;
