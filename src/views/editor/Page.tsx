import type { FC, Ref } from 'react';

import Markdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

import { cn } from '@utils';

type Props = { ref?: Ref<HTMLDivElement>; children: string; className?: string };

/** The page that some Markdown makes. HTML inside it is not run: it stays words. */
const Page: FC<Props> = ({ ref, children, className }) => (
  <div ref={ref} dir="auto" className={cn('page', className)}>
    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[[rehypeHighlight, { detect: false }]]}>
      {children}
    </Markdown>
  </div>
);

export default Page;
