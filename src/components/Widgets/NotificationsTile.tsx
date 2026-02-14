import api from "@/services/api";
import { notification } from "@/types/notification";
import { Bell, Mail, Clock } from "lucide-react";
import { useEffect, useState } from "react";


const NotificationsTile: React.FC = () => {
  const [notifications, setNotifications] = useState<notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get<notification[]>("/Notifications");
      setNotifications(response.data);
    } catch {
      console.log("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Bell className="w-5 h-5 text-red-500" />
          Recent Alerts
        </h3>
        <span className="text-xs text-gray-400">
          {notifications.length} alerts
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : notifications.length > 0 ? (
        <div className="max-h-[220px] overflow-y-auto space-y-4 pr-2 snap-y snap-mandatory scroll-smooth">

          {notifications.map((note) => (
            <div
              key={note.notification_id}
              className="snap-start p-4 rounded-xl border border-gray-100 bg-gray-50 hover:shadow-md transition-all duration-200"
            >
              {/* Top Row */}
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    {note.channel}
                  </span>
                </div>

                <span
                  className={`px-2 py-1 text-[10px] font-semibold rounded-full uppercase tracking-wide ${
                    note.status === "PENDING"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {note.status}
                </span>
              </div>

              {/* Message */}
              <p className="text-sm text-gray-800 leading-relaxed mb-2">
                {note.message}
              </p>

              {/* Time */}
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Clock className="w-3 h-3" />
                {new Date(note.created_at).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          ))}

        </div>
      ) : (
        <div className="text-center py-8 text-gray-400 text-sm">
          <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
          No notifications yet.
        </div>
      )}
    </div>
  );
};

export default NotificationsTile;
