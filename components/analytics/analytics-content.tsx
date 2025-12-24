"use client";

import { BarChart3 } from "lucide-react";



export function AnalyticsContent() {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
            <BarChart3 size={28} />
            Analytics
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <p className="text-sm text-gray-400 mb-1">Tâches totales</p>
            <p className="text-3xl font-semibold text-white">0</p>
          </div>
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <p className="text-sm text-gray-400 mb-1">Tâches complétées</p>
            <p className="text-3xl font-semibold text-green-400">0</p>
          </div>
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <p className="text-sm text-gray-400 mb-1">En cours</p>
            <p className="text-3xl font-semibold text-blue-400">0</p>
          </div>
        </div>

        <div className="bg-[#161b22] border border-gray-800 rounded-lg p-12 text-center">
          <BarChart3 size={48} className="mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-white mb-2">
            Statistiques détaillées
          </h3>
          <p className="text-gray-400">
            Visualisez vos performances et votre progression
          </p>
        </div>
      </div>
    </div>
  );
}
