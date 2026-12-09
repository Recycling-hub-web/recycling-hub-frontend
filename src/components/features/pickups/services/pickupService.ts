import { apiFetch } from '../../../../lib/api';
import { uploadToPresignedUrl } from '../../storageFiles/services/storageFileService';
import type { PresignedUpload } from '../../storageFiles/types';
import type {
  CollectionRequestDetails,
  CollectionRequestListItem,
  LatLng,
  OptimizeRouteResult,
  PickupEvaluationStatus,
  PickupQuickRequestListItem,
  PickupQuickRequestStatus,
  PickupRequestDetails,
  PickupRequestListItem,
  PickupRequestStatus,
  PickupRequestType,
  PickupStatus,
} from '../types';

/** One material line as submitted on an Order's create/update — an
 * Order may hold zero to MAX_PICKUP_ITEMS of these. */
type PickupRequestItemInput = {
  category: string;
  estimated_quantity?: string;
  quantity_unit?: string;
  /** A "What we collect" item id — or, in a form draft only,
   * OTHER_CATALOG_ITEM for "Other (describe it)". */
  catalog_item?: string;
  other_description?: string;
};

type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

// ── PickupRequest (the customer's ask) ──────────────────────────────

type ListPickupRequestsParams = {
  page?: number;
  status?: PickupRequestStatus;
  search?: string;
  requestType?: PickupRequestType;
};

// Admin/staff only — GET /pickup-requests/.
const listPickupRequests = ({
  page = 1,
  status,
  search,
  requestType,
}: ListPickupRequestsParams = {}): Promise<
  Paginated<PickupRequestListItem>
> => {
  const params = new URLSearchParams({ page: String(page) });
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  if (requestType) params.set('request_type', requestType);
  return apiFetch(`/pickup-requests/?${params.toString()}`);
};

// Admin/staff only — GET /pickup-requests/{id}/.
const getPickupRequest = (id: string): Promise<PickupRequestDetails> =>
  apiFetch(`/pickup-requests/${id}/`);

type PickupRequestCreatePayload = {
  request_type?: PickupRequestType;
  full_name: string;
  /** Required for `business` requests only — optional for `individual`,
   * see PickupRequestCreateSerializer.validate on the backend. */
  email?: string;
  phone_number: string;
  /** Optional FK to a collection point, for drop-off instead of
   * doorstep pickup. */
  collection_point?: string;
  pickup_address: string;
  /** Pickup date/time, ISO datetime. Staff forms set it; the public
   * form leaves it out and staff agree a time with the customer. */
  requested_at?: string;
  note?: string;
  /** Admin/staff only: orders to create together with the request (at
   * most 7) — see PickupRequestCreateSerializer.orders. */
  orders?: CreateOrderPayload[];
  /** Admin/staff only, with `orders`: evaluate the request in the same
   * call. */
  evaluation?: RequestEvaluationPayload;
  /** 1–4 photo keys from uploadPublicPickupPhoto — required on the
   * public form, optional for admin/staff. */
  photos?: string[];
};

/** The common subset of what POST /pickup-requests/ always returns —
 * for an anonymous (public) caller the backend deliberately returns
 * only `{id, status}` (security audit L-6: internal fields are for
 * admin/staff only); an authenticated admin/staff caller gets the full
 * PickupRequestDetailsSerializer, a superset of this. */
type PickupRequestCreateResult = {
  id: string;
  status: PickupRequestStatus;
};

// Public, no auth (AllowAny on create — see
// PickupRequestViewSet.get_permissions) — used by both the public
// request form and the admin/staff "New pickup request" view, same
// endpoint either way. Unlike the old, now-removed flat create, there's
// no `items`/`photo` here — those belong to an Order, created
// separately via createOrder below.
const createPickupRequest = (
  payload: PickupRequestCreatePayload,
): Promise<PickupRequestCreateResult> =>
  apiFetch('/pickup-requests/', { method: 'POST', json: payload });

type PickupRequestUpdatePayload = Partial<{
  full_name: string;
  email: string;
  phone_number: string;
  pickup_address: string;
  collection_point: string;
  requested_at: string | null;
  note: string;
}>;

// Admin/staff correcting the requester's own details — see
// PickupRequestUpdateSerializer. `status`/`request_type` aren't
// editable here — status only ever changes via cancel (or the
// automatic recompute once every Order under it is terminal).
const updatePickupRequest = (
  id: string,
  payload: PickupRequestUpdatePayload,
): Promise<PickupRequestDetails> =>
  apiFetch(`/pickup-requests/${id}/`, { method: 'PATCH', json: payload });

type CancelPickupRequestPayload = {
  /** Becomes `cancellation_reason` on the backend. */
  note: string;
};

// Cancels the request AND force-cancels every non-terminal Order under
// it, in one action — see PickupRequestViewSet.cancel /
// cancel_pickup_request on the backend.
const cancelPickupRequest = (
  id: string,
  payload: CancelPickupRequestPayload,
): Promise<PickupRequestDetails> =>
  apiFetch(`/pickup-requests/${id}/cancel/`, { method: 'POST', json: payload });

type CreateOrderPayload = {
  /** Optional now (unlike the old public create) — staff can add/
   * correct them afterward via updateOrder's whole-list items replace,
   * while evaluation is still pending. Max 20. */
  items?: PickupRequestItemInput[];
  /** Up to 4 storage file keys — see PickupPhotosUploader. */
  photos?: string[];
};

/** Evaluating a new pickup request in its create call (admin/staff):
 * `item_prices` lists every item of every order, order by order. */
type RequestEvaluationPayload =
  | { decision: 'approved'; price: string }
  | { decision: 'approved'; item_prices: string[] }
  | { decision: 'rejected'; note: string };

// Admin/staff creating an Order under an existing PickupRequest — up to
// 7 per request (hard block past that, see validate_order_count on the
// backend).
const createOrder = (
  pickupRequestId: string,
  payload: CreateOrderPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickup-requests/${pickupRequestId}/orders/`, {
    method: 'POST',
    json: payload,
  });

// ── Order (CollectionRequest — "Order" is a UI/API label only) ──────

type ListOrdersParams = {
  page?: number;
  pageSize?: number;
  status?: PickupStatus | PickupStatus[];
  search?: string;
  requestType?: PickupRequestType;
  evaluationStatus?: PickupEvaluationStatus;
  /** Collection point id — Orders whose route was dropped off there. */
  dropOffPoint?: string;
};

const listOrders = ({
  page = 1,
  pageSize,
  status,
  search,
  requestType,
  evaluationStatus,
  dropOffPoint,
}: ListOrdersParams = {}): Promise<Paginated<CollectionRequestListItem>> => {
  const params = new URLSearchParams({ page: String(page) });
  if (pageSize) params.set('page_size', String(pageSize));
  if (status)
    params.set('status', Array.isArray(status) ? status.join(',') : status);
  if (search) params.set('search', search);
  if (requestType) params.set('request_type', requestType);
  if (evaluationStatus) params.set('evaluation_status', evaluationStatus);
  if (dropOffPoint) params.set('drop_off_point', dropOffPoint);
  return apiFetch(`/pickups/?${params.toString()}`);
};

const getOrder = (id: string): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/`);

type UpdateOrderPayload = Partial<{
  requested_date: string;
  note: string;
  /** Whole-list replace — every existing item is deleted and recreated
   * from this payload. Only accepted by the backend while
   * evaluation_status is still `pending` (see
   * CollectionRequestUpdateSerializer.validate_items). Contact/address
   * fields used to be editable here too — they live on the parent
   * PickupRequest now (see updatePickupRequest above). */
  items: PickupRequestItemInput[];
}>;

// `status` is deliberately not editable here — see
// CollectionRequestUpdateSerializer's docstring on the backend; status
// only ever changes through schedule/collect/cancel below.
const updateOrder = (
  id: string,
  payload: UpdateOrderPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/`, { method: 'PATCH', json: payload });

const deleteOrder = (id: string): Promise<void> =>
  apiFetch(`/pickups/${id}/`, { method: 'DELETE' });

/** One item's price, for the itemized-pricing path. */
type EvaluateItemInput = {
  item_id: string;
  price: string;
};

type EvaluatePickupPayload = {
  decision: 'approved' | 'rejected';
  /** One lump total — required when approving, unless `items` is given
   * instead. The evaluator's choice, for either request_type. */
  price?: string;
  /** A price per item, summed into the total — required when
   * approving, unless `price` is given instead. */
  items?: EvaluateItemInput[];
  /** Required when rejecting (the reason); optional when approving. */
  note?: string;
};

// Only valid from `pending` — see CollectionRequestDecisionService.evaluate.
// Not a one-shot action: can be called again while still `pending`.
const evaluatePickupRequest = (
  id: string,
  payload: EvaluatePickupPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/evaluate/`, { method: 'POST', json: payload });

/** Evaluating a whole pickup request — every order still open to it
 * (pending or scheduled) at once. `price` is one total, shared across
 * those orders by the backend; `items` prices every item of them. */
type EvaluateRequestPayload = EvaluatePickupPayload;

const evaluateWholeRequest = (
  pickupRequestId: string,
  payload: EvaluateRequestPayload,
): Promise<PickupRequestDetails> =>
  apiFetch(`/pickup-requests/${pickupRequestId}/evaluate/`, {
    method: 'POST',
    json: payload,
  });

type SchedulePickupPayload = {
  collector: string;
  scheduled_at: string;
  note?: string;
};

// Only valid from `pending` + `evaluation_status=approved` — see
// CollectionRequestDecisionService.schedule.
const schedulePickupRequest = (
  id: string,
  payload: SchedulePickupPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/schedule/`, { method: 'POST', json: payload });

type AssignDriverPayload = {
  driver: string;
};

// Assign a driver; pickup time is confirmed separately by the driver. schedulePickupRequest above (a staff
// collector, no driver) still exists on the backend but no longer has a
// frontend caller. Only valid from `pending` +
// `evaluation_status=approved` — see
// CollectionRequestDecisionService.assign_driver.
const assignDriverToRequest = (
  id: string,
  payload: AssignDriverPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/assign-driver/`, { method: 'POST', json: payload });

type BulkAssignDriverPayload = {
  order_ids: string[];
  driver: string;
};

// The batch counterpart to assignDriverToRequest — one driver
// applied to several pending+approved orders at
// once, from a pickup request's own orders table. All-or-nothing: see
// CollectionRequestViewSet.bulk_assign_driver on the backend.
const bulkAssignDriver = (
  payload: BulkAssignDriverPayload,
): Promise<CollectionRequestListItem[]> =>
  apiFetch('/pickups/bulk-assign-driver/', {
    method: 'POST',
    json: payload,
  });

// The driver's self-service counterpart to assignDriverToRequest —
// claims using the logged-in driver's own profile, no body needed.
const claimOrder = (id: string): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/claim/`, { method: 'POST' });

type ConfirmSchedulePayload = {
  scheduled_at: string;
};

// The assigned driver's explicit confirmation of the pickup time —
// closes the gap where assign-driver/claim alone reach `scheduled` with
// no explicit time commitment from the driver. Only valid from
// `scheduled`, and only by the assigned driver. Driver only.
const confirmSchedule = (
  id: string,
  payload: ConfirmSchedulePayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/confirm-schedule/`, {
    method: 'POST',
    json: payload,
  });

/** One item's actual collected quantity — corrects an existing item
 * (`id` given, optionally with a corrected `category`/
 * `estimated_quantity` too), or records a brand-new one the driver
 * found on-site (no `id`, `category`/`collected_quantity`/
 * `quantity_unit` all required). */
type CollectItemInput =
  | {
      id: string;
      collected_quantity?: string;
      category?: string;
      estimated_quantity?: string;
      /** Corrected price for this material — itemized orders only (see
       * PickupRequestItem.agreed_price). */
      price?: string;
    }
  | {
      category: string;
      /** Total price for this new material. */
      price?: string;
      collected_quantity: string;
      /** "kg" or "unit" — may be omitted when the category allows only
       * one (the API fills it in). */
      quantity_unit?: string;
    };

type CollectPickupPayload = {
  /** Single-item convenience path — only valid when the request has
   * exactly one item. Use `items` instead for a multi-item request. */
  collected_quantity?: string;
  /** Per-item collected quantities (and on-site additions/corrections)
   * for a multi-item request. */
  items?: CollectItemInput[];
  note?: string;
  /** Corrected price for a lump-sum order's listed materials (new
   * on-site materials are added on top). Itemized orders send a `price`
   * on each existing item instead. */
  agreed_price?: string;
  /** Driver-collected only — ignored by the backend otherwise. See
   * FinanceRecord on the backend, updated by this same collect() call. */
  actual_amount?: string;
  payment_method?: 'duitnow' | 'bank_transfer';
  proof_of_payment?: string;
};

// Only valid from `scheduled` — see CollectionRequestDecisionService.collect.
const collectPickupRequest = (
  id: string,
  payload: CollectPickupPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/collect/`, { method: 'POST', json: payload });

type DropOffItem = {
  id: string;
  /** Optional — confirms nothing was lost/damaged in transit. */
  delivered_quantity?: string;
};

type DropOffPayload = {
  items: DropOffItem[];
  /** One proof photo for the whole batch, not per item. */
  proof?: string;
  /** The store the batch is dropped at — the route's planned end point,
   * or a different one if the driver went elsewhere. Required by the
   * backend when the route has no end point yet. */
  collection_point?: string;
};

// The driver's batch store drop-off — every selected item on their
// current open Route, in one write. See
// apps.pickups.services.drop_off_route on the backend.
const dropOffRoute = (
  payload: DropOffPayload,
): Promise<CollectionRequestListItem[]> =>
  apiFetch('/pickups/drop-off/', { method: 'POST', json: payload });

type OptimizeRoutePayload = {
  request_ids: string[];
  /** Omit once the route already has one — the backend ignores a
   * conflicting value after the first call, a route doesn't change
   * destination mid-way. */
  collection_point?: string | null;
  origin: LatLng;
};

// Driver only, only for their own current open Route's `scheduled`
// stops — see apps.pickups.services.optimize_route on the backend.
// Nothing here is persisted beyond the route's own collection_point;
// re-optimizing is just calling this again.
const optimizeRoute = (
  payload: OptimizeRoutePayload,
): Promise<OptimizeRouteResult> =>
  apiFetch('/pickups/optimize-route/', { method: 'POST', json: payload });

// Receiving Officer (or admin) verifying a delivered request and
// closing it out — only valid from `delivered`. See
// CollectionRequestDecisionService.close_delivery.
const closeDelivery = (id: string): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/close/`, { method: 'POST' });

type CancelOrderPayload = {
  /** Becomes `cancellation_reason` on the backend. */
  note: string;
};

// Not valid once `collected` or already `cancelled` — see
// CollectionRequestDecisionService.cancel.
const cancelOrder = (
  id: string,
  payload: CancelOrderPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/${id}/cancel/`, { method: 'POST', json: payload });

// ── Quick leads (PickupQuickRequest — unaffected by the Request/Order
// split beyond convert()'s payload, below) ──────────────────────────

type CreateQuickPickupRequestPayload = {
  request_type?: PickupRequestType;
  phone_number: string;
};

// Public on the backend (PickupQuickRequestViewSet.get_permissions) —
// same reasoning as createPickupRequest above.
const createQuickPickupRequest = (
  payload: CreateQuickPickupRequestPayload,
): Promise<PickupQuickRequestListItem> =>
  apiFetch('/pickups/quick/', { method: 'POST', json: payload });

type ListQuickPickupRequestsParams = {
  status?: PickupQuickRequestStatus;
};

const listQuickPickupRequests = ({
  status,
}: ListQuickPickupRequestsParams = {}): Promise<
  Paginated<PickupQuickRequestListItem>
> => {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  const query = params.toString();
  return apiFetch(`/pickups/quick/${query ? `?${query}` : ''}`);
};

const getQuickPickupRequest = (
  id: string,
): Promise<PickupQuickRequestListItem> => apiFetch(`/pickups/quick/${id}/`);

// Purely informational — doesn't block converting later. 400 if the
// lead was already converted.
const cancelQuickPickupRequest = (
  id: string,
): Promise<PickupQuickRequestListItem> =>
  apiFetch(`/pickups/quick/${id}/cancel/`, { method: 'POST' });

const markQuickPickupRequestContacted = (
  id: string,
): Promise<PickupQuickRequestListItem> =>
  apiFetch(`/pickups/quick/${id}/mark-contacted/`, { method: 'POST' });

type ConvertQuickPickupRequestPayload = PickupRequestCreatePayload & {
  /** Optional — unlike createOrder, there's no separate step here: the
   * lead is completed into a PickupRequest and one Order under it in a
   * single call (see PickupQuickRequestViewSet.convert on the backend).
   * No `photos` here — convert() doesn't accept them. */
  items?: PickupRequestItemInput[];
};

// Completes a lead into a real pickup request — creates both a
// PickupRequest and one Order under it in a single step, linking this
// lead to the new Order. Admin/staff only.
const convertQuickPickupRequest = (
  id: string,
  payload: ConvertQuickPickupRequestPayload,
): Promise<CollectionRequestDetails> =>
  apiFetch(`/pickups/quick/${id}/convert/`, { method: 'POST', json: payload });

type DailyVolumePoint = {
  date: string;
  count: number;
};

/** The public form's photo upload — no login: the API's dedicated
 * anonymous endpoint (images only, 5 MB, its own folder) hands out the
 * presigned URL, then the browser PUTs the file straight to storage. */
const uploadPublicPickupPhoto = async (
  file: File,
): Promise<{ file_key: string; public_url: string | null }> => {
  const { uploads } = await apiFetch<{ uploads: PresignedUpload[] }>(
    '/pickups/photo-upload-url/',
    {
      method: 'POST',
      json: {
        file_name: file.name,
        content_type: file.type,
        file_size: file.size,
      },
    },
  );
  const [upload] = uploads;
  if (!upload) throw new Error('Could not start the upload.');
  await uploadToPresignedUrl(upload, file);
  return { file_key: upload.file_key, public_url: upload.public_url };
};

export {
  assignDriverToRequest,
  bulkAssignDriver,
  cancelOrder,
  cancelPickupRequest,
  cancelQuickPickupRequest,
  claimOrder,
  closeDelivery,
  collectPickupRequest,
  confirmSchedule,
  convertQuickPickupRequest,
  createOrder,
  createPickupRequest,
  createQuickPickupRequest,
  deleteOrder,
  dropOffRoute,
  evaluatePickupRequest,
  evaluateWholeRequest,
  getOrder,
  getPickupRequest,
  getQuickPickupRequest,
  listOrders,
  listPickupRequests,
  listQuickPickupRequests,
  markQuickPickupRequestContacted,
  optimizeRoute,
  schedulePickupRequest,
  updateOrder,
  updatePickupRequest,
  uploadPublicPickupPhoto,
};
export type {
  AssignDriverPayload,
  BulkAssignDriverPayload,
  CancelOrderPayload,
  CancelPickupRequestPayload,
  CollectItemInput,
  CollectPickupPayload,
  ConfirmSchedulePayload,
  ConvertQuickPickupRequestPayload,
  CreateOrderPayload,
  CreateQuickPickupRequestPayload,
  DailyVolumePoint,
  DropOffItem,
  DropOffPayload,
  EvaluateItemInput,
  EvaluatePickupPayload,
  EvaluateRequestPayload,
  ListOrdersParams,
  ListPickupRequestsParams,
  ListQuickPickupRequestsParams,
  OptimizeRoutePayload,
  Paginated,
  PickupRequestCreatePayload,
  PickupRequestCreateResult,
  PickupRequestItemInput,
  PickupRequestUpdatePayload,
  RequestEvaluationPayload,
  SchedulePickupPayload,
  UpdateOrderPayload,
};
