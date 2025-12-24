"use client";

import { Calendar } from "lucide-react";



export function CalendarContent() {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
            <Calendar size={28} />
            Calendrier
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-[#161b22] border border-gray-800 rounded-lg p-12 text-center">
          <Calendar size={48} className="mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-white mb-2">
            Vue calendrier
          </h3>
          <p className="text-gray-400">
            Visualisez vos tâches dans un calendrier
          </p>
        </div>
      </div>
    </div>
  );
}
