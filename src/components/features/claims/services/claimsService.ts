import { apiFetch } from '../../../../lib/api';
import type {
  ClaimCategory,
  ClaimListItem,
  ClaimStatus,
  Vehicle,
} from '../types';

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

type ListClaimsParams = {
  page?: number;
  pageSize?: number;
  status?: ClaimStatus;
  category?: ClaimCategory;
};

// GET /claims/ — accounting/admin see every claim; staff is read-only
// over the same list; a driver sees only their own (mirrors Finance's
// own role split, see financeService.listFinanceRecords).
const listClaims = ({
  page = 1,
  pageSize,
  status,
  category,
}: ListClaimsParams = {}): Promise<Paginated<ClaimListItem>> => {
  const params = new URLSearchParams({ page: String(page) });
  if (pageSize) params.set('page_size', String(pageSize));
  if (status) params.set('status', status);
  if (category) params.set('category', category);
  return apiFetch(`/claims/?${params.toString()}`);
};

// GET /claims/{id}/ — same serializer as the list.
const getClaim = (id: string): Promise<ClaimListItem> =>
  apiFetch(`/claims/${id}/`);

// POST /claims/ — create. Same shape for both categories now: the
// driver's vehicle (petrol only) is resolved server-side from their
// own assignment, never sent by the form.
type CreateClaimPayload = {
  category: ClaimCategory;
  date: string;
  amount_claimed: number;
  receipt?: string;
};

const createClaim = (payload: CreateClaimPayload): Promise<ClaimListItem> =>
  apiFetch('/claims/', { method: 'POST', json: payload });

// POST /claims/{id}/approve/ — `amount_approved` optional; omit to
// approve and mark paid at the claimed amount. The payment reference is
// required; the proof file is optional. A reference already recorded on
// another payout is refused (`code: "duplicate_reference"`) unless
// `confirmDuplicateReference` is set.
type ApproveClaimPayload = {
  paymentReference: string;
  paymentProof?: string;
  amountApproved?: number;
  confirmDuplicateReference?: boolean;
};

const approveClaim = (
  id: string,
  {
    paymentReference,
    paymentProof = '',
    amountApproved,
    confirmDuplicateReference = false,
  }: ApproveClaimPayload,
): Promise<ClaimListItem> =>
  apiFetch(`/claims/${id}/approve/`, {
    method: 'POST',
    json: {
      payment_reference: paymentReference,
      payment_proof: paymentProof,
      confirm_duplicate_reference: confirmDuplicateReference,
      ...(amountApproved !== undefined
        ? { amount_approved: amountApproved }
        : {}),
    },
  });

type BulkPayClaimsPayload = {
  claim_ids: string[];
  driver: string;
  total_amount: string;
  payment_reference: string;
  payment_proof?: string;
  confirm_duplicate_reference?: boolean;
};

const bulkPayClaims = (
  payload: BulkPayClaimsPayload,
): Promise<{
  batch_id: string;
  count: number;
  claim_ids: string[];
  total_amount: string;
}> => apiFetch('/claims/bulk-pay/', { method: 'POST', json: payload });

// POST /claims/{id}/reject/ — `rejection_reason` is required.
const rejectClaim = (
  id: string,
  rejectionReason: string,
): Promise<ClaimListItem> =>
  apiFetch(`/claims/${id}/reject/`, {
    method: 'POST',
    json: { rejection_reason: rejectionReason },
  });

// GET /claims/vehicles/mine/ — the requesting driver's own assigned
// vehicle. 404s with {"detail": "No vehicle is assigned to you."} when
// none is assigned — an expected, valid state (see useMyVehicle),
// not an error.
const getMyVehicle = (): Promise<Vehicle> => apiFetch('/claims/vehicles/mine/');

export {
  approveClaim,
  bulkPayClaims,
  createClaim,
  getClaim,
  getMyVehicle,
  listClaims,
  rejectClaim,
};
export type {
  ApproveClaimPayload,
  CreateClaimPayload,
  ListClaimsParams,
  Paginated,
};
