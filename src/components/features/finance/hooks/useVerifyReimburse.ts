import { useState } from 'react';

import {
  verifyAndReimburse,
  type VerifyAndReimbursePayload,
} from '../services/financeService';

/** Accounting/admin/staff's Verify & Reimburse — one id or many at once
 * (bulk pay-back), same single action either way. The reference (and
 * optional proof) applies to every id in this call. */
const useVerifyReimburse = () => {
  const [loading, setLoading] = useState(false);

  const execute = async (ids: string[], payload: VerifyAndReimbursePayload) => {
    setLoading(true);
    try {
      return await verifyAndReimburse(ids, payload);
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading };
};

export { useVerifyReimburse };
