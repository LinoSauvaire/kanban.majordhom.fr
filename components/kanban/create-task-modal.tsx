"use client";

import { useState } from "react";
import { createTask } from "@/actions";
import { X, Calendar as CalendarIcon, Flag } from "lucide-react";

interface Priority {
  id: string;
  name: string;
  color: string;
}

interface CreateTaskModalProps {
  projectId: string;
  statusId: string;
  priorities: Priority[];
  onClose: () => void;
}

export function CreateTaskModal({ projectId, statusId, priorities, onClose }: CreateTaskModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    formData.append("projectId", projectId);
    formData.append("statusId", statusId);

    const result = await createTask(formData);

    if (result.success) {
      onClose();
      window.location.reload();
    } else {
      setError(result.error || "Erreur lors de la création");
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#161b22] rounded-xl border border-gray-800 w-full max-w-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">Nouvelle tâche</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Titre *
            </label>
            <input
              type="text"
              name="title"
              required
              autoFocus
              className="w-full px-4 py-2.5 bg-[#0d1117] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="Titre de la tâche"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description <span className="text-gray-500">(optionnel)</span>
            </label>
            <textarea
              name="description"
              rows={4}
              className="w-full px-4 py-2.5 bg-[#0d1117] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
              placeholder="Description détaillée..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {priorities.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Flag size={16} />
                  Priorité
                </label>
                <select
                  name="priorityId"
                  className="w-full px-4 py-2.5 bg-[#0d1117] border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="">Aucune</option>
                  {priorities.map((priority) => (
                    <option key={priority.id} value={priority.id}>
                      {priority.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                <CalendarIcon size={16} />
                Date d'échéance
              </label>
              <input
                type="date"
                name="dueDate"
                className="w-full px-4 py-2.5 bg-[#0d1117] border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Création...</span>
                </>
              ) : (
                "Créer la tâche"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
