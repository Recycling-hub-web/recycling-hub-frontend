'use client';

import { useState } from 'react';
import { LuPackage, LuPencil, LuPlus } from 'react-icons/lu';

import { ApiError } from '../../../../lib/api';
import { PageContainer } from '../../../layout/PageContainer';
import { AlertBanner } from '../../../ui/AlertBanner';
import { StatusBadge } from '../../../ui/badges/StatusBadge';
import { Button } from '../../../ui/buttons/Button';
import { IconButton } from '../../../ui/buttons/IconButton';
import { LinkIconButton } from '../../../ui/buttons/LinkIconButton';
import { Switch } from '../../../ui/buttons/Switch';
import { Card } from '../../../ui/card/Card';
import { SortableList } from '../../../ui/dnd/SortableList';
import { EmptyState } from '../../../ui/empty/EmptyState';
import { Loading } from '../../../ui/loading/Loading';
import { PageHeader } from '../../../ui/PageHeader';
import { useToast } from '../../../ui/toast/ToastContext';
import { CATALOG_ICONS } from '../constants';
import { useCatalog } from '../hooks';
import { formatItemPrices } from '../prices';
import {
  reorderCatalogCategories,
  reorderCatalogItems,
  updateCatalogItem,
} from '../services/catalogService';
import type { CatalogBasePath, CatalogCategory, CatalogItem } from '../types';
import { CategoryDialog } from './CategoryDialog';
import { ItemThumb } from './ItemThumb';

type CatalogViewProps = {
  basePath: CatalogBasePath;
  /** Admin can change the catalog; staff only view it. */
  canManage: boolean;
};

/** "What we collect" in the admin: items grouped by category, drag to
 * reorder (categories and the items inside each), an active switch per
 * item, and the category dialog. */
const CatalogView = ({ basePath, canManage }: CatalogViewProps) => {
  const toast = useToast();
  const {
    categories,
    items,
    loading,
    error,
    refetch,
    setCategories,
    setItems,
  } = useCatalog();
  const [dialog, setDialog] = useState<{
    open: boolean;
    category: CatalogCategory | null;
  }>({ open: false, category: null });
  const [toggling, setToggling] = useState<string | null>(null);

  const failed = (err: unknown, fallback: string) => {
    toast.error(fallback, err instanceof ApiError ? err.message : undefined);
    refetch();
  };

  const reorderCategories = async (ids: string[]) => {
    const byId = new Map(categories.map((c) => [c.id, c]));
    setCategories(ids.map((id) => byId.get(id)!));
    try {
      await reorderCatalogCategories(ids);
    } catch (err) {
      failed(err, 'Could not save the new order');
    }
  };

  const reorderItems = async (categoryId: string, ids: string[]) => {
    const rank = new Map(ids.map((id, index) => [id, index]));
    setItems((prev) =>
      prev.map((item) =>
        rank.has(item.id) ? { ...item, sort_order: rank.get(item.id)! } : item,
      ),
    );
    try {
      await reorderCatalogItems(categoryId, ids);
    } catch (err) {
      failed(err, 'Could not save the new order');
    }
  };

  const toggleActive = async (item: CatalogItem, isActive: boolean) => {
    setToggling(item.id);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_active: isActive } : i)),
    );
    try {
      await updateCatalogItem(item.id, { is_active: isActive });
      toast.success(
        isActive ? 'Item shown' : 'Item hidden',
        `${item.name} is ${isActive ? 'back on' : 'off'} the website.`,
      );
    } catch (err) {
      failed(err, 'Could not change this item');
    } finally {
      setToggling(null);
    }
  };

  const itemsOf = (categoryId: string) =>
    items
      .filter((item) => item.category === categoryId)
      .sort(
        (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
      );

  if (loading && !categories.length) return <Loading text="Loading catalog…" />;

  return (
    <PageContainer>
      <PageHeader
        title="What we collect"
        subtitle={
          canManage
            ? 'The electronics and electrical appliances on the website. Drag to reorder.'
            : 'The electronics and electrical appliances on the website.'
        }
        actions={
          canManage ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => setDialog({ open: true, category: null })}
              >
                <LuPlus className="me-1.5 size-4" aria-hidden />
                New category
              </Button>
              <Button href={`${basePath}/items/new`}>
                <LuPlus className="me-1.5 size-4" aria-hidden />
                New item
              </Button>
            </div>
          ) : undefined
        }
      />

      <AlertBanner message={error} />

      {!categories.length && !error ? (
        <EmptyState
          icon={<LuPackage />}
          title="No categories yet"
          description="Add a category, then the items in it."
        />
      ) : (
        <SortableList
          items={categories}
          onReorder={reorderCategories}
          disabled={!canManage}
          handleLabel={(c) => `Move category ${c.name}`}
          className="space-y-4"
          renderItem={(category, { handle }) => {
            const { Icon } = CATALOG_ICONS[category.icon] ?? CATALOG_ICONS.plug;
            const categoryItems = itemsOf(category.id);
            return (
              <Card className="p-0" data-catalog-category={category.slug}>
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                  {handle}
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="flex flex-wrap items-center gap-2 font-semibold text-neutral-950">
                      {category.name}
                      {!category.is_active && (
                        <StatusBadge variant="neutral">Hidden</StatusBadge>
                      )}
                    </h2>
                    <p className="truncate text-xs text-slate-500">
                      {category.description || '—'} · {categoryItems.length}{' '}
                      {categoryItems.length === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex shrink-0 items-center gap-1">
                      <IconButton
                        variant="ghost"
                        icon={<LuPencil className="size-4" />}
                        aria-label={`Edit category ${category.name}`}
                        onClick={() => setDialog({ open: true, category })}
                      />
                      <LinkIconButton
                        href={`${basePath}/items/new?category=${category.id}`}
                        icon={<LuPlus className="size-4" />}
                        title={`Add item to ${category.name}`}
                        variant="ghost"
                      />
                    </div>
                  )}
                </div>

                {categoryItems.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-slate-500">
                    No items in this category yet.
                  </p>
                ) : (
                  <SortableList
                    items={categoryItems}
                    onReorder={(ids) => reorderItems(category.id, ids)}
                    disabled={!canManage}
                    handleLabel={(item) => `Move ${item.name}`}
                    className="divide-y divide-slate-100"
                    renderItem={(item, parts) => (
                      <div
                        className={`flex items-center gap-3 bg-white px-4 py-3 ${
                          item.is_active ? '' : 'opacity-60'
                        }`}
                        data-catalog-item={item.slug}
                      >
                        {parts.handle}
                        <ItemThumb item={item} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-neutral-950">
                            {item.name}
                          </p>
                          <p className="truncate text-sm text-slate-500">
                            {item.show_price
                              ? formatItemPrices(item) ||
                                'No price — Get a quote'
                              : 'Price hidden — Get a quote'}
                          </p>
                        </div>
                        <Switch
                          checked={item.is_active}
                          onChange={(next) => toggleActive(item, next)}
                          label={`Show ${item.name} on the website`}
                          disabled={!canManage || toggling === item.id}
                        />
                        {canManage && (
                          <LinkIconButton
                            href={`${basePath}/items/${item.id}/edit`}
                            icon={<LuPencil className="size-4" />}
                            title={`Edit ${item.name}`}
                            variant="ghost"
                          />
                        )}
                      </div>
                    )}
                  />
                )}
              </Card>
            );
          }}
        />
      )}

      {canManage && (
        <CategoryDialog
          open={dialog.open}
          category={dialog.category}
          onClose={() => setDialog({ open: false, category: null })}
          onSaved={(message) => {
            setDialog({ open: false, category: null });
            toast.success(message);
            refetch();
          }}
        />
      )}
    </PageContainer>
  );
};

export { CatalogView };
