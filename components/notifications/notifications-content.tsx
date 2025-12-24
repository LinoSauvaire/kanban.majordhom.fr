"use client";

import { Bell, Check } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface NotificationsContentProps {
  notifications: any[];
}

export function NotificationsContent({ notifications }: NotificationsContentProps) {
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <div className="border-b border-gray-800 bg-[#161b22]">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-white flex items-center gap-3">
              <Bell size={28} />
              Notifications
            </h1>
            {notifications.length > 0 && (
              <button className="text-sm text-blue-400 hover:text-blue-300">
                Tout marquer comme lu
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {notifications.length === 0 ? (
          <div className="bg-[#161b22] border border-gray-800 rounded-lg p-12 text-center">
            <Bell size={48} className="mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Aucune notification
            </h3>
            <p className="text-gray-400">
              Vous êtes à jour !
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-4 p-4 bg-[#161b22] border rounded-lg transition-colors ${
                  notif.read
                    ? "border-gray-800"
                    : "border-blue-500/30 bg-blue-500/5"
                }`}
              >
                <div className="flex-1">
                  <h3 className="font-medium text-white mb-1">{notif.title}</h3>
                  <p className="text-sm text-gray-400 mb-2">{notif.message}</p>
                  <p className="text-xs text-gray-500">{formatDate(notif.createdAt)}</p>
                </div>
                {!notif.read && (
                  <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                    <Check size={16} className="text-gray-400" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
