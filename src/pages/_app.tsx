import '../styles/global.css';

import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

import { SmoothScroll } from '../components/ui/SmoothScroll';
import { ToastProvider } from '../components/ui/toast/ToastContext';
import type { AppPropsWithLayout } from '../types/next';

const MyApp = ({ Component, pageProps }: AppPropsWithLayout) => {
  const router = useRouter();
  const [transitioning, setTransitioning] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStart = () => setTransitioning(true);
    const handleComplete = () => {
      setTransitioning(false);
      if (wrapperRef.current) {
        wrapperRef.current.classList.remove('page-transition-enter');
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        wrapperRef.current.offsetHeight;
        wrapperRef.current.classList.add('page-transition-enter');
      }
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    // No AuthProvider here: the public site never uses the signed-in user,
    // and loading it cost every visitor two failing API calls per page.
    // The staff portal (src/app) has its own providers.
    <ToastProvider>
      <SmoothScroll root>
        <div
          ref={wrapperRef}
          className={`page-transition-enter transition-opacity duration-200 ${
            transitioning ? 'opacity-30' : 'opacity-100'
          }`}
        >
          {getLayout(<Component {...pageProps} />)}
        </div>
      </SmoothScroll>
    </ToastProvider>
  );
};

export default MyApp;
