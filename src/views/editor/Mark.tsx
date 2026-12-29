import type { FC } from 'react';

import { cn } from '@utils';

/** One of the design's drawings, in the colour of the text around it. */
export const Mark: FC<{ name: string; className?: string }> = ({ name, className }) => (
  <span aria-hidden className={cn('mark', `mark-${name}`, className)} />
);
