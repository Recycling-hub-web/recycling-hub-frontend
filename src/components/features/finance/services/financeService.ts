import { apiFetch } from '../../../../lib/api';
import type { FinanceRecordListItem, FinanceStatus } from '../types';

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

type ListFinanceRecordsParams = {
  page?: number;
  pageSize?: number;
  status?: FinanceStatus;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  ordering?: string;
};

// GET /finance/ — accounting/admin/staff see every record; a driver
// sees only their own (see FinanceRecordViewSet.get_queryset).
const listFinanceRecords = ({
  page = 1,
  pageSize,
  status,
  search,
  createdFrom,
  createdTo,
  ordering,
}: ListFinanceRecordsParams = {}): Promise<
  Paginated<FinanceRecordListItem>
> => {
  const params = new URLSearchParams({ page: String(page) });
  if (pageSize) params.set('page_size', String(pageSize));
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  if (createdFrom) params.set('created_from', createdFrom);
  if (createdTo) params.set('created_to', createdTo);
  if (ordering) params.set('ordering', ordering);
  return apiFetch(`/finance/?${params.toString()}`);
};

// GET /finance/{id}/ — same serializer as the list.
const getFinanceRecord = (id: string): Promise<FinanceRecordListItem> =>
  apiFetch(`/finance/${id}/`);

// POST /finance/verify-reimburse/ — accounting/admin/staff, single or
// bulk. `reference` (the bank/DuitNow transaction reference) is required
// and `proof` optional; both apply to every id in the batch. A reference
// already recorded on another payout is refused
// (`code: "duplicate_reference"`) unless `confirmDuplicateReference`.
type VerifyAndReimbursePayload = {
  reference: string;
  proof?: string;
  confirmDuplicateReference?: boolean;
};

const verifyAndReimburse = (
  ids: string[],
  {
    reference,
    proof = '',
    confirmDuplicateReference = false,
  }: VerifyAndReimbursePayload,
): Promise<FinanceRecordListItem[]> =>
  apiFetch('/finance/verify-reimburse/', {
    method: 'POST',
    json: {
      ids,
      reference,
      proof,
      confirm_duplicate_reference: confirmDuplicateReference,
    },
  });

export { getFinanceRecord, listFinanceRecords, verifyAndReimburse };
export type { ListFinanceRecordsParams, Paginated, VerifyAndReimbursePayload };
