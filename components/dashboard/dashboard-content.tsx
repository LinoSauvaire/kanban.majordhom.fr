"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, FolderKanban } from "lucide-react";
import { CreateProjectModal } from "./create-project-modal";
import Link from "next/link";

interface DashboardContentProps {
  projects: any[];
}

export function DashboardContent({ projects }: DashboardContentProps) {
  const searchParams = useSearchParams();
  const [showCreateModal, setShowCreateModal] = useState(searchParams.get("modal") === "new-project");

  return (
    <>
      <div className="min-h-screen bg-[#0d1117]">
        {/* Header */}
        <div className="border-b border-gray-800 bg-[#161b22]">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-white">Projets</h1>
                <p className="mt-1 text-sm text-gray-400">
                  {projects.length} projet{projects.length > 1 ? "s" : ""} au total
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
              >
                <Plus size={18} />
                Nouveau projet
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
                <FolderKanban size={32} className="text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Aucun projet pour le moment
              </h3>
              <p className="text-gray-400 mb-6 text-center max-w-md">
                Commencez par créer votre premier projet pour organiser vos tâches
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                <Plus size={20} />
                Créer un projet
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.slug}`}
                  className="group bg-[#161b22] border border-gray-800 rounded-lg p-5 hover:border-gray-700 transition-all hover:shadow-lg hover:shadow-blue-500/10"
                >
                  {/* Couleur du projet */}
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: project.color + "20", color: project.color }}
                    >
                      <FolderKanban size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors truncate">
                        {project.name}
                      </h3>
                      {project.description && (
                        <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                          {project.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <span className="text-gray-400">
                        {project._count.tasks} tâche{project._count.tasks > 1 ? "s" : ""}
                      </span>
                      <span className="text-gray-400">
                        {project.members.length} membre{project.members.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                  </div>

                  {/* Membres */}
                  {project.members.length > 0 && (
                    <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-800">
                      {project.members.slice(0, 3).map((member: any) => (
                        <div
                          key={member.id}
                          className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                          title={member.user.name || member.user.email}
                        >
                          {(member.user.name || member.user.email).charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {project.members.length > 3 && (
                        <div className="w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 text-xs">
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showCreateModal && (
        <CreateProjectModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  );
}
