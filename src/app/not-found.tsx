import type { Metadata } from 'next';

import { AppNotFoundView } from '../components/public/not-found/AppNotFoundView';

// Unmatched URLs land here (the App Router owns them alongside pages/).
export const metadata: Metadata = {
  title: 'Page not found | Recycling Hub',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <AppNotFoundView />;
}
