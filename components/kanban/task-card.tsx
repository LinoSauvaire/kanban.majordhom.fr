"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDate, getInitials } from "@/lib/utils";
import { MessageCircle, Paperclip, Calendar, GripVertical } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string | null;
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

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-[#0d1117] border border-gray-800 rounded-lg p-3 hover:border-gray-700 transition-all cursor-pointer group ${
        isDragging ? "opacity-50 shadow-2xl ring-2 ring-blue-500" : "hover:shadow-lg"
      }`}
    >
      <div className="space-y-2.5">
        {/* Header with drag handle */}
        <div className="flex items-start gap-2">
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 text-gray-600 hover:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          >
            <GripVertical size={16} />
          </button>
          <div className="flex-1">
            {/* Priority Badge */}
            {task.priority && (
              <div className="mb-2">
                <span 
                  className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  style={{ 
                    backgroundColor: task.priority.color + "20",
                    color: task.priority.color 
                  }}
                >
                  {task.priority.name}
                </span>
              </div>
            )}

            {/* Title */}
            <h4 className="font-medium text-white text-sm line-clamp-2 mb-2">
              {task.title}
            </h4>

            {/* Description */}
            {task.description && (
              <p className="text-xs text-gray-400 line-clamp-2 mb-3">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-800">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {task._count.comments > 0 && (
              <div className="flex items-center gap-1">
                <MessageCircle size={14} />
                <span>{task._count.comments}</span>
              </div>
            )}
            {task._count.images > 0 && (
              <div className="flex items-center gap-1">
                <Paperclip size={14} />
                <span>{task._count.images}</span>
              </div>
            )}
            {task.dueDate && (
              <div className={`flex items-center gap-1 ${
                new Date(task.dueDate) < new Date() ? "text-red-400" : ""
              }`}>
                <Calendar size={14} />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}
          </div>

          {/* Assignees */}
          {task.assignees.length > 0 && (
            <div className="flex -space-x-2">
              {task.assignees.slice(0, 3).map((assignee) => (
                <div
                  key={assignee.user.id}
                  className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 text-white text-xs flex items-center justify-center border-2 border-[#0d1117] font-semibold"
                  title={assignee.user.name || assignee.user.email}
                >
                  {getInitials(assignee.user.name || assignee.user.email)}
                </div>
              ))}
              {task.assignees.length > 3 && (
                <div className="w-6 h-6 rounded-full bg-gray-700 text-gray-300 text-xs flex items-center justify-center border-2 border-[#0d1117]">
                  +{task.assignees.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
