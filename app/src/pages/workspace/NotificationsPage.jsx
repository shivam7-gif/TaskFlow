import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { notificationsService } from "../../services/org.service";
import { useAuthStore } from "../../store/authStore";

export default function NotificationsPage() {
  const setUnreadCount = useAuthStore((s) => s.setUnreadCount);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationsService.list();
      const list = res.items || res || [];
      setItems(list);
      setUnreadCount(list.filter((n) => !n.read).length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    notificationsService
      .list()
      .then((res) => {
        if (!active) return;
        const list = res.items || res || [];
        setItems(list);
        setUnreadCount(list.filter((n) => !n.read).length);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [setUnreadCount]);

  const handleMarkAll = async () => {
    await notificationsService.markAllRead();
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
        <h1 className="text-[18px] font-semibold text-[#111827]">Notifications</h1>
        <button type="button" onClick={handleMarkAll} className="tf-btn-secondary px-3">
          Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="tf-card h-36 animate-pulse" />
      ) : items.length === 0 ? (
        <p className="py-6 text-xs text-[#6B7280]">No unread notifications.</p>
      ) : (
        <div className="tf-card divide-y divide-[#E5E7EB]">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && notificationsService.markRead(n.id).then(load)}
              className={`flex cursor-pointer items-start justify-between gap-4 px-4 py-3 hover:bg-[#F9FAFB] ${
                n.read ? "bg-white" : "bg-[#EFF6FF]/40"
              }`}
            >
              <div>
                <p className="text-sm text-[#111827]">{n.message}</p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {n.taskId && (
                <Link to={`/tasks/${n.taskId}`} className="shrink-0 text-xs font-medium text-[#2563EB] hover:underline">
                  Open
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
