'use client';

import { InputField } from '../../../form/fields/InputField';
import { SelectField } from '../../../form/fields/SelectField';
import type { PriceFormState } from '../pricing';
import { QUANTITY_UNIT_LABELS, type QuantityUnit } from '../types';

type PricingFieldsProps = {
  value: PriceFormState;
  /** The material's "Measured by" units — prices are per one of these. */
  allowedUnits: QuantityUnit[];
  errors: Record<string, string>;
  onChange: (field: keyof PriceFormState, value: string) => void;
  disabled?: boolean;
};

/** Guide prices for the public Prices page. All optional — a material is
 * listed there once it has a scrap price. */
const PricingFields = ({
  value,
  allowedUnits,
  errors,
  onChange,
  disabled = false,
}: PricingFieldsProps) => {
  const unitOptions = allowedUnits.map((unit) => ({
    value: unit,
    label:
      unit === 'kg'
        ? 'Per kg'
        : `Per ${QUANTITY_UNIT_LABELS[unit].toLowerCase()}`,
  }));
  const update = (field: string, next: string) =>
    onChange(field as keyof PriceFormState, next);

  return (
    <fieldset className="mb-2 rounded-xl border border-slate-200 p-4 sm:col-span-2">
      <legend className="px-1 text-sm font-semibold text-slate-900">
        Website prices
      </legend>
      <p className="mb-4 text-xs text-slate-500">
        Optional guide prices for the public Prices page. A material is listed
        there once it has a scrap price.
      </p>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <InputField
          label="Scrap price"
          field="scrap_price"
          type="number"
          prefix="RM"
          required={false}
          placeholder="Old, broken or scrap"
          formData={value}
          errors={errors}
          updateFormData={update}
          disabled={disabled}
        />
        <SelectField
          label="Price per"
          field="price_unit"
          options={unitOptions}
          formData={value}
          errors={errors}
          updateFormData={update}
          disabled={disabled || unitOptions.length < 2}
        />
        <InputField
          label="Working price from"
          field="working_price_min"
          type="number"
          prefix="RM"
          required={false}
          placeholder="Optional"
          formData={value}
          errors={errors}
          updateFormData={update}
          disabled={disabled}
        />
        <InputField
          label="Working price up to"
          field="working_price_max"
          type="number"
          prefix="RM"
          required={false}
          placeholder="Optional"
          formData={value}
          errors={errors}
          updateFormData={update}
          disabled={disabled}
        />
      </div>
    </fieldset>
  );
};

export { PricingFields };
