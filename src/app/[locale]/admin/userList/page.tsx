import AdminFieldList from "@/components/Admin/FieldData/AdminFieldList";
import AdminUserList from "@/components/Admin/UserData/UserList";

//http://localhost:3000/en/admin/userList
export default async function EditFieldPage() {

  return (
    <div className="p-6">
      <AdminUserList/>
    </div>
  );
}