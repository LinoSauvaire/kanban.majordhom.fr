"use client";

import { Settings, User, Bell, Shield, Palette } from "lucide-react";

interface SettingsContentProps {
  user: any;
}

export function SettingsContent({ user }: SettingsContentProps) {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
            <Settings size={28} />
            Paramètres
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Profile */}
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <User size={20} />
              Profil
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Nom</label>
                <input
                  type="text"
                  defaultValue={user.name || ""}
                  className="w-full px-4 py-2 bg-[#0d1117] border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Email</label>
                <input
                  type="email"
                  defaultValue={user.email}
                  disabled
                  className="w-full px-4 py-2 bg-[#0d1117] border border-gray-800 rounded-lg text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Bell size={20} />
              Notifications
            </h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Notifications par email</span>
                <input type="checkbox" defaultChecked className="toggle" />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Notifications push</span>
                <input type="checkbox" defaultChecked className="toggle" />
              </label>
            </div>
          </div>

          {/* Appearance */}
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Palette size={20} />
              Apparence
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Thème</label>
                <select className="w-full px-4 py-2 bg-[#0d1117] border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="dark">Sombre</option>
                  <option value="light">Clair</option>
                  <option value="system">Système</option>
                </select>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield size={20} />
              Sécurité
            </h2>
            <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors text-sm">
              Changer le mot de passe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
