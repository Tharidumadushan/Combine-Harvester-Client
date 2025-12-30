import { notification } from "@/types/notification";
import { UserResponse } from "@/types/userData";
import { Bell } from "lucide-react";

const  notifications: notification[] = [{
  id: 20,
  text: "Aswesuma Denawa ganin",
  date: "2025/12/28"
},{
  id: 21,
  text: "Aswesuma Denawa ganin",
  date: "2025/12/28"
},{
  id: 22,
  text: "Aswesuma Denawa ganin",
  date: "2025/12/28"
}]

const NotificationsTile = ({ user }: { user: UserResponse }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
      <Bell className="w-5 h-5 text-red-500" /> Recent Alerts
    </h3>
    <div className="space-y-3">
      {notifications===null? <p className="text-sm text-gray-800">Nothing for Now</p> : ''} 

      {notifications.map(note => (
        <div key={note.id} className="border-l-4 border-green-600 pl-3 py-1">
          <p className="text-sm text-gray-800">{note.text}</p>
          <p className="text-[10px] text-gray-400">{note.date}</p>
        </div>
      ))}
    </div>
  </div>
);
export default NotificationsTile;