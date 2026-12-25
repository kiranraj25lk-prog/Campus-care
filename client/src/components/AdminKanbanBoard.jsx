import React from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import PriorityBadge from './PriorityBadge';
import { formatCategoryLabel, formatTokenNumber } from '../lib/complaintHelpers';
import { getComplaintAgeDays, isComplaintOverdueByDays } from '../config/overdueConfig';

const COLUMNS = [
  { id: 'pending', title: 'Pending' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'resolved', title: 'Resolved' }
];

function KanbanCard({ complaint, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(complaint.id),
    data: { complaint }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.65 : 1
  };

  const ageDays = getComplaintAgeDays(complaint.created_at);
  const overdue = isComplaintOverdueByDays(complaint);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onOpen?.(complaint)}
      className="p-3.5 rounded-[18px] bg-white/[0.05] border border-[var(--border-subtle)] hover:border-[var(--border-glow)] cursor-grab active:cursor-grabbing space-y-2 transition"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-white">
          {formatTokenNumber(complaint)}
        </span>
        <div className="flex items-center gap-1.5">
          {overdue && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/20 text-rose-300 border border-rose-500/40">
              Overdue
            </span>
          )}
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      <p className="text-xs font-medium text-white line-clamp-2">{complaint.title}</p>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
        <span>{formatCategoryLabel(complaint.category)}</span>
        <span>{ageDays === 0 ? 'Today' : `${ageDays}d ago`}</span>
      </div>
    </div>
  );
}

function KanbanColumn({ id, title, items, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`pf-card p-4 flex flex-col min-h-[380px] transition ${
        isOver ? 'border-white/50 bg-white/[0.08]' : ''
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-subtle)]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-white">{title}</h3>
        <span className="pf-badge px-2 py-0.5 text-[11px]">{items.length}</span>
      </div>

      <div className="space-y-2.5 flex-1">
        {items.length === 0 ? (
          <div className="h-24 flex items-center justify-center text-[11px] text-[var(--text-muted)] border border-dashed border-[var(--border-subtle)] rounded-2xl">
            Drop complaints here
          </div>
        ) : (
          items.map((c) => <KanbanCard key={c.id} complaint={c} onOpen={onOpen} />)
        )}
      </div>
    </div>
  );
}

export default function AdminKanbanBoard({ complaints, onStatusDrop, onOpenModal }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;
    const targetStatus = String(over.id);
    const complaint = active.data.current?.complaint;
    if (!complaint || complaint.status === targetStatus) return;
    onStatusDrop?.(complaint, targetStatus);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => {
          const items = complaints.filter((c) => {
            const st = String(c.status || 'pending').toLowerCase();
            if (col.id === 'in_progress' && st === 'escalated') return true;
            return st === col.id;
          });
          return (
            <KanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              items={items}
              onOpen={onOpenModal}
            />
          );
        })}
      </div>
    </DndContext>
  );
}
