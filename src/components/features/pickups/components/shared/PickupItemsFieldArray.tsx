'use client';

import { LuPlus, LuTrash2 } from 'react-icons/lu';

import { usePortalLocale } from '../../../../../contexts/PortalLocaleContext';
import { localizeErrors } from '../../../../../lib/localizeErrors';
import { InputField } from '../../../../form/fields/InputField';
import {
  SelectField,
  type SelectOption,
} from '../../../../form/fields/SelectField';
import { Button } from '../../../../ui/buttons/Button';
import { usePickupCatalog } from '../../hooks/usePickupCatalog';
import type { PickupRequestItemInput } from '../../services/pickupService';
import {
  QUANTITY_UNIT_LABELS,
  QUANTITY_UNITS,
  type UnitsByCategory,
} from '../../units';
import { OTHER_CATALOG_ITEM } from '../../utils/catalogItems';

const EMPTY_ITEM: PickupRequestItemInput = {
  category: '',
  estimated_quantity: '',
  quantity_unit: '',
  catalog_item: '',
  other_description: '',
};

type PickupItemsFieldArrayLabels = {
  itemsSection: string;
  category: string;
  estimatedQuantity: string;
  estimatedQuantityPlaceholder: string;
  quantityUnit: string;
  quantityUnitPlaceholder: string;
  addItem: string;
  removeItem: string;
  /** Per-row heading shown with 2+ rows, numbered, e.g. "Item" → "Item 2". */
  itemHeading: string;
};

type PickupItemsFieldArrayProps = {
  items: PickupRequestItemInput[];
  onChange: (items: PickupRequestItemInput[]) => void;
  categoryOptions: SelectOption[];
  /** How each category is measured — the unit dropdown only offers the
   * chosen category's units. */
  unitsByCategory?: UnitsByCategory;
  loadingCategories?: boolean;
  disabled?: boolean;
  /** One error map per row, same shape/index as `items`. */
  errors?: Record<string, string>[];
  /** Caller-provided labels support both the public dictionary and portal locale. */
  labels: PickupItemsFieldArrayLabels;
};

/** Shared repeatable "materials" editor — a request (individual or
 * business alike) can hold several items in one visit, e.g. "10
 * computers, 3 phones, 3 AirPods." Used by the admin/staff order forms.
 * Each row names what the item is from the "What we collect" catalog
 * (or "Other (describe it)") as well as its material category. */
const PickupItemsFieldArray = ({
  items,
  onChange,
  categoryOptions,
  unitsByCategory = {},
  loadingCategories = false,
  disabled = false,
  errors = [],
  labels,
}: PickupItemsFieldArrayProps) => {
  const { t } = usePortalLocale();
  const catalog = usePickupCatalog();
  const unitsFor = (category: string) =>
    category ? unitsByCategory[category] ?? QUANTITY_UNITS : [];
  // Every catalog item is e-waste, so picking one fills in that material
  // when none is chosen yet.
  const eWaste = categoryOptions.find(
    (option) =>
      typeof option !== 'string' &&
      option.label.trim().toLowerCase() === 'e-waste',
  );
  const eWasteId =
    eWaste && typeof eWaste !== 'string' ? String(eWaste.value) : '';

  const updateItem = (index: number, field: string, value: string) => {
    onChange(
      items.map((item, i) => {
        if (i !== index) return item;
        const next = { ...item, [field]: value };
        let categoryChanged = field === 'category';
        if (
          field === 'catalog_item' &&
          value &&
          value !== OTHER_CATALOG_ITEM &&
          !next.category &&
          eWasteId
        ) {
          next.category = eWasteId;
          categoryChanged = true;
        }
        // A new category keeps the unit only if it allows it; a
        // category with a single unit always uses it.
        if (categoryChanged) {
          const allowed = unitsFor(next.category);
          if (
            allowed.length === 1 ||
            !(allowed as string[]).includes(next.quantity_unit ?? '')
          ) {
            next.quantity_unit = allowed.length === 1 ? allowed[0] : '';
          }
        }
        return next;
      }),
    );
  };

  const addItem = () => onChange([...items, { ...EMPTY_ITEM }]);

  const removeItem = (index: number) =>
    onChange(items.filter((_, i) => i !== index));

  return (
    <div className="mb-4 sm:col-span-2">
      {/* Section header — the add action sits top-right, like every
          section-level action in the app. */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-900">
          {t(labels.itemsSection)}
        </p>
        <Button
          type="button"
          variant="secondary"
          onClick={addItem}
          disabled={disabled}
          className="px-3.5 py-1.5 text-xs"
        >
          <LuPlus className="mr-1.5 size-3.5" />
          {t(labels.addItem)}
        </Button>
      </div>
      <div className="space-y-4">
        {items.map((item, index) => (
          // eslint-disable-next-line react/no-array-index-key -- rows have no stable id until submitted; index is fine for a client-only draft list
          <div key={index} className="rounded-xl border border-slate-200 p-4">
            {items.length > 1 && (
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {t(labels.itemHeading)} {index + 1}
                </p>
                <Button
                  type="button"
                  variant="danger-outline"
                  onClick={() => removeItem(index)}
                  disabled={disabled}
                  className="px-3.5 py-1.5 text-xs"
                >
                  <LuTrash2 className="mr-1.5 size-3.5" />
                  {t(labels.removeItem)}
                </Button>
              </div>
            )}
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <SelectField
                  label={t('Item')}
                  field="catalog_item"
                  required={false}
                  options={catalog.options}
                  formData={item}
                  errors={localizeErrors(errors[index], t)}
                  updateFormData={(field, value) =>
                    updateItem(index, field, value)
                  }
                  disabled={disabled || catalog.loading}
                />
              </div>
              {item.catalog_item === OTHER_CATALOG_ITEM && (
                <div className="sm:col-span-3">
                  <InputField
                    label={t('Describe the item')}
                    field="other_description"
                    placeholder={t('e.g. Arcade machine')}
                    formData={item}
                    errors={localizeErrors(errors[index], t)}
                    updateFormData={(field, value) =>
                      updateItem(index, field, value)
                    }
                    disabled={disabled}
                  />
                </div>
              )}
              <SelectField
                label={t(labels.category)}
                field="category"
                options={categoryOptions}
                formData={item}
                errors={localizeErrors(errors[index], t)}
                updateFormData={(field, value) =>
                  updateItem(index, field, value)
                }
                disabled={disabled || loadingCategories}
              />
              <InputField
                label={t(labels.estimatedQuantity)}
                field="estimated_quantity"
                type="number"
                required={false}
                placeholder={
                  item.quantity_unit === 'unit'
                    ? t('e.g. 3')
                    : t(labels.estimatedQuantityPlaceholder)
                }
                formData={item}
                errors={localizeErrors(errors[index], t)}
                updateFormData={(field, value) =>
                  updateItem(index, field, value)
                }
                disabled={disabled}
              />
              <SelectField
                label={t(labels.quantityUnit)}
                field="quantity_unit"
                options={unitsFor(item.category).map((unit) => ({
                  value: unit,
                  label: t(QUANTITY_UNIT_LABELS[unit]),
                }))}
                formData={item}
                errors={localizeErrors(errors[index], t)}
                updateFormData={(field, value) =>
                  updateItem(index, field, value)
                }
                // Nothing to choose until a category is picked, or when it
                // allows only one unit (already filled in).
                disabled={disabled || unitsFor(item.category).length <= 1}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export { PickupItemsFieldArray };
export type { PickupItemsFieldArrayLabels };
