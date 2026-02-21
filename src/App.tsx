import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Plus, LayoutList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './utils/cn';

interface Item {
  id: string;
  title: string;
  description: string;
  color: string;
}

const INITIAL_ITEMS: Item[] = [
  { id: '1', title: 'Design System', description: 'Update the typography scales and spacing tokens.', color: 'bg-blue-500' },
  { id: '2', title: 'User Dashboard', description: 'Implement the new analytics widgets and charts.', color: 'bg-purple-500' },
  { id: '3', title: 'Auth Flow', description: 'Add multi-factor authentication support.', color: 'bg-emerald-500' },
  { id: '4', title: 'Mobile App', description: 'Optimize image loading performance for iOS.', color: 'bg-orange-500' },
  { id: '5', title: 'Documentation', description: 'Write API references for the new endpoints.', color: 'bg-pink-500' },
];

export function App() {
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }

    setActiveId(null);
  };

  const addItem = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newItems = [
      ...items,
      {
        id,
        title: `New Task ${items.length + 1}`,
        description: 'Click to edit this description.',
        color: ['bg-red-500', 'bg-indigo-500', 'bg-amber-500', 'bg-cyan-500'][Math.floor(Math.random() * 4)],
      },
    ];
    setItems(newItems);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const activeItem = activeId ? items.find((item) => item.id === activeId) : null;

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900 font-sans selection:bg-blue-100">
      <div className="max-w-2xl mx-auto py-16 px-6">
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <LayoutList size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
              <p className="text-slate-500 text-sm">Drag handles to reorder your list</p>
            </div>
          </div>
          <button
            onClick={addItem}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 transition-colors px-4 py-2 rounded-lg text-sm font-medium shadow-sm active:scale-95"
          >
            <Plus size={16} />
            Add Task
          </button>
        </header>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <div className="relative">
            <SortableContext items={items} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-3">
                <AnimatePresence initial={false}>
                  {items.map((item, index) => (
                    <SortableItem
                      key={item.id}
                      item={item}
                      index={index}
                      onDelete={() => removeItem(item.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </SortableContext>
          </div>

          <DragOverlay
            dropAnimation={{
              sideEffects: defaultDropAnimationSideEffects({
                styles: {
                  active: {
                    opacity: '0.4',
                  },
                },
              }),
            }}
          >
            {activeItem ? (
              <ItemCard item={activeItem} index={items.findIndex(i => i.id === activeItem.id)} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>

        {items.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 border-2 border-dashed border-slate-200 rounded-2xl"
          >
            <p className="text-slate-400">No tasks left. High five!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function SortableItem({ item, index, onDelete }: { item: Item; index: number; onDelete: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative transition-opacity duration-200",
        isDragging && "opacity-30 grayscale-[0.5]"
      )}
    >
      <ItemCard
        item={item}
        index={index}
        listeners={listeners}
        attributes={attributes}
        onDelete={onDelete}
      />
    </div>
  );
}

function ItemCard({
  item,
  index,
  listeners,
  attributes,
  isOverlay,
  onDelete
}: {
  item: Item;
  index: number;
  listeners?: any;
  attributes?: any;
  isOverlay?: boolean;
  onDelete?: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 transition-all duration-200",
        isOverlay ? "shadow-2xl ring-2 ring-blue-500 cursor-grabbing scale-105 z-50" : "shadow-sm hover:shadow-md hover:border-slate-300"
      )}
    >
      <div className="flex flex-col items-center justify-center w-8">
        <motion.span
          key={index}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-xs font-bold text-slate-300 tabular-nums"
        >
          {(index + 1).toString().padStart(2, '0')}
        </motion.span>
      </div>

      <div
        {...attributes}
        {...listeners}
        className={cn(
          "cursor-grab active:cursor-grabbing p-2 -ml-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-colors",
          isOverlay && "cursor-grabbing"
        )}
      >
        <GripVertical size={20} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <div className={cn("w-2 h-2 rounded-full", item.color)} />
          <h3 className="font-semibold text-slate-800 truncate leading-tight">
            {item.title}
          </h3>
        </div>
        <p className="text-slate-500 text-sm truncate leading-relaxed">
          {item.description}
        </p>
      </div>

      {!isOverlay && (
        <button
          onClick={onDelete}
          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={18} />
        </button>
      )}
    </motion.div>
  );
}
