import type { IconType } from 'react-icons';
import {
  LuHardDrive,
  LuLaptop,
  LuMicrowave,
  LuMonitor,
  LuPlug,
  LuPrinter,
  LuSmartphone,
} from 'react-icons/lu';

import type { CatalogIcon, PriceUnit } from './types';

/** The icons a category can use — the same names the backend accepts. */
const CATALOG_ICONS: Record<CatalogIcon, { label: string; Icon: IconType }> = {
  smartphone: { label: 'Phone', Icon: LuSmartphone },
  laptop: { label: 'Laptop', Icon: LuLaptop },
  printer: { label: 'Printer', Icon: LuPrinter },
  monitor: { label: 'Monitor', Icon: LuMonitor },
  'hard-drive': { label: 'Hard drive', Icon: LuHardDrive },
  microwave: { label: 'Appliance', Icon: LuMicrowave },
  plug: { label: 'Plug', Icon: LuPlug },
};

const ICON_OPTIONS = (Object.keys(CATALOG_ICONS) as CatalogIcon[]).map(
  (value) => ({ value, label: CATALOG_ICONS[value].label }),
);

const PRICE_UNIT_OPTIONS: { value: PriceUnit; label: string }[] = [
  { value: 'item', label: 'Per item' },
  { value: 'kg', label: 'Per kg' },
];

const SHOW_PRICE_OPTIONS = [
  { value: 'true', label: 'Yes — show on the website' },
  { value: 'false', label: 'No — show "Get a quote"' },
];

export { CATALOG_ICONS, ICON_OPTIONS, PRICE_UNIT_OPTIONS, SHOW_PRICE_OPTIONS };
