"use client";

import { Users, Mail, Briefcase, CheckCircle2, Calendar } from "lucide-react";

interface User {
  id: string;
  name: string | null;
  email: string;
  avatar: string | null;
  createdAt: Date;
  _count: {
    projectMemberships: number;
    assignedTasks: number;
  };
}

interface TeamContentProps {
  users: User[];
  currentUserId: string;
}

export function TeamContent({ users, currentUserId }: TeamContentProps) {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
                <Users size={28} />
                Équipe Tremplin
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                {users.length} membre{users.length > 1 ? 's' : ''} au total
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <div
              key={user.id}
              className="bg-[#161b22] border border-gray-800 rounded-lg p-6 hover:border-gray-700 transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-lg font-semibold flex-shrink-0">
                  {(user.name || user.email).charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white truncate">
                      {user.name || user.email.split('@')[0]}
                    </h3>
                    {user.id === currentUserId && (
                      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                        Vous
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-400">
                    <Mail size={14} />
                    <span className="truncate">{user.email}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
                    <Briefcase size={14} />
                  </div>
                  <div className="text-lg font-semibold text-white">
                    {user._count.projectMemberships}
                  </div>
                  <div className="text-xs text-gray-500">Projets</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
                    <CheckCircle2 size={14} />
                  </div>
                  <div className="text-lg font-semibold text-white">
                    {user._count.assignedTasks}
                  </div>
                  <div className="text-xs text-gray-500">Tâches</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                <Calendar size={12} />
                <span>Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
