"use client";

import Link from "next/link";

interface ProjectHeaderProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    color: string | null;
  };
  userRole: string;
  userId: string;
}

export function ProjectHeader({ project, userRole }: ProjectHeaderProps) {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link 
                href="/dashboard"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                ← Retour
              </Link>
            </div>
            
            <div className="flex items-center gap-3">
              {project.color && (
                <div 
                  className="w-3 h-8 rounded"
                  style={{ backgroundColor: project.color }}
                />
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {project.name}
                </h1>
                {project.description && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                    {project.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
              {userRole}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
