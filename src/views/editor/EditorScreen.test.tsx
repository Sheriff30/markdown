// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { Tooltip } from '@components/ui';

import { AuthProvider } from '@contexts';
import { docsApi } from '@api/handlers';
import { ReactRouterKitProvider } from '@routes/routerAdapter';

import '../../i18n';
import { EditorScreen } from './EditorScreen';

const DOC = { id: 'd', name: 'one.md', content: '# One', revision: 3, isShared: false, createdAt: '2026-01-01T00:00:00Z' };
const open = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider signOutWith={async () => {}}>
        <Tooltip.Provider>
          <ReactRouterKitProvider>
            <MemoryRouter>
              <EditorScreen doc={DOC} docs={[DOC]} isDrawerOpen={false} onDrawer={() => {}} />
            </MemoryRouter>
          </ReactRouterKitProvider>
        </Tooltip.Provider>
      </AuthProvider>
    </QueryClientProvider>,
  );
const type = (text: string) => fireEvent.change(screen.getByRole('textbox', { name: 'Markdown' }), { target: { value: text } });

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('the editor', () => {
  it('saves over the revision it started from', async () => {
    const save = vi.spyOn(docsApi, 'save').mockResolvedValue(4);
    open();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Save Changes' }).disabled).toBe(true);
    type('# Two');
    expect(await screen.findByRole('heading', { name: 'Two' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 's', ctrlKey: true });
    await waitFor(() => expect(save.mock.calls[0]?.[0]).toMatchObject({ id: 'd', content: '# Two', revision: 3 }));
  });

  it('keeps what was not saved for the next visit', () => {
    const first = open();
    type('# Not yet');
    first.unmount();
    open();
    expect(screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Markdown' }).value).toBe('# Not yet');
  });
});
