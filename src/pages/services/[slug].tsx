import type { GetServerSideProps } from 'next';

import { SERVICES } from '../../constants/content';

/** The old one-page-per-service URLs: every service now lives on
 * /services, so each permanently redirects to its section there. */
export const getServerSideProps: GetServerSideProps = async ({
  params,
  locale,
}) => {
  const slug = String(params?.slug ?? '');
  if (!SERVICES.some((service) => service.slug === slug))
    return { notFound: true };
  return {
    redirect: {
      destination: `${locale === 'bm' ? '/bm' : ''}/services#${slug}`,
      permanent: true,
    },
  };
};

const ServiceRedirect = () => null;

export default ServiceRedirect;
