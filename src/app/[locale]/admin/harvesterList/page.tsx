import AdminFieldList from "@/components/Admin/FieldData/AdminFieldList";
import HarvesterList from "@/components/Admin/HarvesterData/HarvesterList";
import AdminUserList from "@/components/Admin/UserData/UserList";

//http://localhost:3000/en/admin/haresterList
export default async function EditFieldPage() {

  return (
    <div className="p-6">
      <HarvesterList/>
    </div>
  );
}