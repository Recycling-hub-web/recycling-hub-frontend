import Document, { Head, Html, Main, NextScript } from 'next/document';

import { AppConfig } from '../config/site.config';

// Google Search Console "HTML tag" verification: the content value
// Search Console gives you (not secret). Read when the page is rendered,
// so set it in Vercel and redeploy. Unset → no tag.
const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION;

class MyDocument extends Document {
  // eslint-disable-next-line class-methods-use-this
  render() {
    return (
      <Html lang={AppConfig.locale}>
        <Head>
          {googleSiteVerification && (
            <meta
              name="google-site-verification"
              content={googleSiteVerification}
            />
          )}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@700;800&display=swap"
            rel="stylesheet"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
