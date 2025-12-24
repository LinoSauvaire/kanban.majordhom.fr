"use client";

import { useState } from "react";
import { KanbanBoard } from "@/components/kanban/board";
import { ChevronLeft, Settings, Users, MoreHorizontal, FolderKanban, UserPlus } from "lucide-react";
import Link from "next/link";
import { AddMemberModal } from "./add-member-modal";

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface ProjectContentProps {
  project: any;
  tasks: any[];
  userRole: string;
  userId: string;
  availableUsers: User[];
}

export function ProjectContent({ project, tasks, userRole, availableUsers }: ProjectContentProps) {
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/dashboard"
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <ChevronLeft size={20} />
            </Link>
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: project.color + "20", color: project.color }}
              >
                <FolderKanban size={24} />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">{project.name}</h1>
                {project.description && (
                  <p className="text-sm text-gray-400">{project.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Membres */}
              <div className="flex items-center gap-1">
                {project.members.slice(0, 5).map((member: any) => (
                  <div
                    key={member.id}
                    className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-semibold border-2 border-[#161b22]"
                    title={member.user.name || member.user.email}
                  >
                    {(member.user.name || member.user.email).charAt(0).toUpperCase()}
                  </div>
                ))}
                {project.members.length > 5 && (
                  <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 text-xs border-2 border-[#161b22]">
                    +{project.members.length - 5}
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => setShowAddMemberModal(true)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
                title="Ajouter un membre"
              >
                <UserPlus size={20} />
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                <Users size={20} />
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                <Settings size={20} />
              </button>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                <MoreHorizontal size={20} />
              </button>
            </div>
          </div>

          {/* Onglets de vue */}
          <div className="flex items-center gap-1">
            <button className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium">
              Kanban
            </button>
            <button className="px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm font-medium transition-colors">
              Liste
            </button>
            <button className="px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm font-medium transition-colors">
              Timeline
            </button>
            <button className="px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm font-medium transition-colors">
              Calendrier
            </button>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="p-6">
        <KanbanBoard
          project={project}
          tasks={tasks}
          statuses={project.statuses}
          priorities={project.priorities}
          userRole={userRole}
        />
      </div>

      {/* Modal Ajout Membre */}
      {showAddMemberModal && (
        <AddMemberModal
          projectId={project.id}
          availableUsers={availableUsers}
          onClose={() => setShowAddMemberModal(false)}
        />
      )}
    </div>
  );
}
