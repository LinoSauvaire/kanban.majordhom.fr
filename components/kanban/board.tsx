"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { KanbanColumn } from "./column";
import { TaskCard } from "./task-card";
import { CreateTaskModal } from "./create-task-modal";
import { updateTask } from "@/actions";

interface Task {
  id: string;
  title: string;
  description: string | null;
  statusId: string;
  priorityId: string | null;
  dueDate: Date | null;
  position: number;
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
  position: number;
}

interface Priority {
  id: string;
  name: string;
  color: string;
  level: number;
}

interface KanbanBoardProps {
  project: {
    id: string;
  };
  tasks: Task[];
  statuses: Status[];
  priorities: Priority[];
  userRole: string;
}

export function KanbanBoard({ project, tasks, statuses, priorities, userRole }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedStatusId, setSelectedStatusId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const newStatusId = over.id as string;

    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.statusId === newStatusId) return;

    // Optimistic update would go here
    await updateTask({
      id: taskId,
      statusId: newStatusId,
    });
  };

  const handleCreateTask = (statusId: string) => {
    setSelectedStatusId(statusId);
    setShowCreateModal(true);
  };

  const canEdit = userRole !== "READER";

  return (
    <>
      <DndContext 
        sensors={sensors}
        onDragStart={handleDragStart} 
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 min-h-[calc(100vh-200px)]">
          {statuses.map((status) => {
            const statusTasks = tasks.filter((t) => t.statusId === status.id);
            
            return (
              <KanbanColumn
                key={status.id}
                status={status}
                tasks={statusTasks}
                canEdit={canEdit}
                onCreateTask={() => handleCreateTask(status.id)}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="rotate-2 opacity-90 scale-105">
              <TaskCard task={activeTask} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {showCreateModal && selectedStatusId && (
        <CreateTaskModal
          projectId={project.id}
          statusId={selectedStatusId}
          priorities={priorities}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedStatusId(null);
          }}
        />
      )}
    </>
  );
}
