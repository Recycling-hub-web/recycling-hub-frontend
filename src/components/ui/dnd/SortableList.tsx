'use client';

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';
import { LuGripVertical } from 'react-icons/lu';

type HandleProps = {
  /** Spread onto the drag handle button. */
  handle: ReactNode;
};

type SortableListProps<T extends { id: string }> = {
  items: T[];
  /** Called with the ids in their new order after a drop. */
  onReorder: (ids: string[]) => void;
  renderItem: (item: T, parts: HandleProps) => ReactNode;
  /** Names the handle for screen readers, e.g. "Move Laptops". */
  handleLabel: (item: T) => string;
  /** No handles and no dragging — e.g. a view-only role. */
  disabled?: boolean;
  className?: string;
};

const SortableRow = ({
  id,
  disabled,
  label,
  children,
}: {
  id: string;
  disabled: boolean;
  label: string;
  children: (handle: ReactNode) => ReactNode;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });
  const handle = disabled ? null : (
    <button
      type="button"
      ref={setActivatorNodeRef}
      aria-label={label}
      className="inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <LuGripVertical className="size-4" aria-hidden />
    </button>
  );
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'relative z-10 opacity-80 shadow-lg' : ''}
    >
      {children(handle)}
    </li>
  );
};

/** A vertical list reorderable by drag (mouse, touch) or keyboard (focus
 * the handle, Space, arrows, Space). Rendering is the caller's; this
 * supplies each row's handle. */
const SortableList = <T extends { id: string }>({
  items,
  onReorder,
  renderItem,
  handleLabel,
  disabled = false,
  className = '',
}: SortableListProps<T>) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const ids = items.map((item) => item.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    onReorder(arrayMove(ids, from, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className={className}>
          {items.map((item) => (
            <SortableRow
              key={item.id}
              id={item.id}
              disabled={disabled}
              label={handleLabel(item)}
            >
              {(handle) => renderItem(item, { handle })}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
};

export { SortableList };
