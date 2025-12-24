"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { TaskCard } from "./task-card";
import { Plus, MoreHorizontal } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string | null;
  priorityId: string | null;
  dueDate: Date | null;
  assignees: Array<{
    user: {
      id: string;
      name: string | null;
      email: string;
    };
  }>;
  priority: {
    name: string;
    color: string;
  } | null;
  _count: {
    comments: number;
    images: number;
  };
}

interface Status {
  id: string;
  name: string;
  color: string;
}

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  canEdit: boolean;
  onCreateTask: () => void;
}

export function KanbanColumn({ status, tasks, canEdit, onCreateTask }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status.id,
  });

  return (
    <div className="flex-shrink-0 w-80">
      <div className={`bg-[#161b22] rounded-lg border border-gray-800 transition-all ${
        isOver ? "border-blue-500 bg-blue-500/5" : ""
      }`}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: status.color }}
            />
            <h3 className="font-medium text-white text-sm">
              {status.name}
            </h3>
            <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
              {tasks.length}
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            {canEdit && (
              <button
                onClick={onCreateTask}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
                title="Ajouter une tâche"
              >
                <Plus size={16} />
              </button>
            )}
            <button
              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
              title="Options"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>

        <div ref={setNodeRef} className="p-3 space-y-2 min-h-[calc(100vh-300px)] max-h-[calc(100vh-300px)] overflow-y-auto">
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  );
}
