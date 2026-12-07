import { useState } from 'react';

import {
  approveClaim,
  type ApproveClaimPayload,
} from '../services/claimsService';

/** Accounting/admin's Approve & pay action — `amountApproved` optional,
 * omit to approve at the claimed amount (see claimsService.approveClaim). */
const useApproveClaim = () => {
  const [loading, setLoading] = useState(false);

  const execute = async (id: string, payload: ApproveClaimPayload) => {
    setLoading(true);
    try {
      return await approveClaim(id, payload);
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading };
};

export { useApproveClaim };
