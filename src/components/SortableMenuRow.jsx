import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function SortableMenuRow({ item, disabled, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, position: "relative", zIndex: isDragging ? 10 : undefined }}
      className={`flex items-center gap-3 rounded-xl bg-white p-4 ${isDragging ? "shadow-lg ring-2 ring-[#173B30]" : ""}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-disabled={disabled}
        aria-label={`Reorder ${item.name}`}
        className="touch-none cursor-grab rounded p-2 text-gray-500 active:cursor-grabbing aria-disabled:cursor-default aria-disabled:opacity-40"
      >
        <GripVertical size={20} aria-hidden="true" />
      </button>
      {children}
    </div>
  );
}
