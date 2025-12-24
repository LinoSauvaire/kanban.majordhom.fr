"use client";

import { useState } from "react";
import { Search, Clock, Hash } from "lucide-react";

export function SearchContent() {
  const [query, setQuery] = useState("");

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-white mb-2">Recherche</h1>
          <p className="text-sm text-gray-400">
            Recherchez dans vos projets et tâches
          </p>
        </div>

        {/* Search Input */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher des tâches, projets..."
            className="w-full pl-12 pr-4 py-3 bg-[#161b22] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Recent Searches */}
        <div>
          <h2 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
            <Clock size={16} />
            Recherches récentes
          </h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3 px-4 py-3 bg-[#161b22] border border-gray-800 rounded-lg text-gray-400 text-sm">
              <Hash size={16} />
              <span>Aucune recherche récente</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
