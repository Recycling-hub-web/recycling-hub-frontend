import type { GetServerSideProps } from 'next';

/** The old Prices page — guide prices now live on /devices. */
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  redirect: {
    destination: locale === 'bm' ? '/bm/devices' : '/devices',
    permanent: true,
  },
});

const PricingRedirect = () => null;

export default PricingRedirect;
