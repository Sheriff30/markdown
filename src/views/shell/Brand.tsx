import type { FC } from 'react';

import { APP_CONFIGURATIONS } from '@app-config';

export const Brand: FC = () => <span role="img" aria-label={APP_CONFIGURATIONS.APP_NAME} className="mark mark-logo" />;
