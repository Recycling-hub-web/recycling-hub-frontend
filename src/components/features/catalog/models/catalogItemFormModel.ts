import type { StoredImage } from '../../../form/upload/SingleImageUpload';
import type { ItemPayload } from '../services/catalogService';
import type { CatalogItem, PriceUnit } from '../types';

type StepId = 'item' | 'price' | 'review';

const STEPS: { id: StepId; label: string; description: string }[] = [
  { id: 'item', label: 'Item', description: 'What it is, with a photo.' },
  {
    id: 'price',
    label: 'Price',
    description: 'Optional guide prices for the website.',
  },
  { id: 'review', label: 'Review & save', description: 'Check, then save.' },
];

type FormState = {
  category: string;
  name: string;
  photo: StoredImage;
  note: string;
  price_working: string;
  price_not_working: string;
  price_unit: PriceUnit;
  show_price: 'true' | 'false';
};

type FieldName = keyof FormState;

const STEP_FIELDS: Record<StepId, FieldName[]> = {
  item: ['category', 'name', 'note'],
  price: ['price_working', 'price_not_working'],
  review: [],
};

const emptyForm = (category = ''): FormState => ({
  category,
  name: '',
  photo: null,
  note: '',
  price_working: '',
  price_not_working: '',
  price_unit: 'item',
  show_price: 'true',
});

const formFromItem = (item: CatalogItem): FormState => ({
  category: item.category,
  name: item.name,
  photo: item.photo,
  note: item.note,
  price_working: item.price_working ?? '',
  price_not_working: item.price_not_working ?? '',
  price_unit: item.price_unit,
  show_price: item.show_price ? 'true' : 'false',
});

const validateField = (field: FieldName, data: FormState): string => {
  switch (field) {
    case 'category':
      return data.category ? '' : 'Choose a category.';
    case 'name':
      if (!data.name.trim()) return 'Name is required.';
      return data.name.trim().length > 120
        ? 'Keep it under 120 characters.'
        : '';
    case 'note':
      return data.note.length > 255 ? 'Keep it under 255 characters.' : '';
    case 'price_working':
    case 'price_not_working': {
      const raw = data[field].trim();
      return raw && !(Number(raw) >= 0) ? 'Enter 0 or more.' : '';
    }
    default:
      return '';
  }
};

const validateStep = (step: StepId, data: FormState) => {
  const errors: Partial<Record<FieldName, string>> = {};
  STEP_FIELDS[step].forEach((field) => {
    const message = validateField(field, data);
    if (message) errors[field] = message;
  });
  return errors;
};

const price = (value: string) => value.trim() || null;

const toPayload = (data: FormState): ItemPayload => ({
  category: data.category,
  name: data.name.trim(),
  photo: data.photo?.file_key ?? null,
  note: data.note.trim(),
  price_working: price(data.price_working),
  price_not_working: price(data.price_not_working),
  price_unit: data.price_unit,
  show_price: data.show_price === 'true',
});

/** Compares as numbers, so "12" and "12.00" are the same price. */
const samePrice = (a: string, b: string | null) =>
  a.trim() === '' ? b === null : b !== null && Number(a) === Number(b);

const hasChanges = (data: FormState, item: CatalogItem) =>
  data.category !== item.category ||
  data.name.trim() !== item.name ||
  (data.photo?.file_key ?? '') !== (item.photo?.file_key ?? '') ||
  data.note.trim() !== item.note ||
  !samePrice(data.price_working, item.price_working) ||
  !samePrice(data.price_not_working, item.price_not_working) ||
  data.price_unit !== item.price_unit ||
  (data.show_price === 'true') !== item.show_price;

export {
  emptyForm,
  formFromItem,
  hasChanges,
  STEP_FIELDS,
  STEPS,
  toPayload,
  validateField,
  validateStep,
};
export type { FieldName, FormState, StepId };
