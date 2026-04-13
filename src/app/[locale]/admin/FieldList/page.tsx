import AdminFieldList from "@/components/Admin/FieldData/AdminFieldList";

//http://localhost:3000/en/admin/fieldList
export default async function EditFieldPage() {

  return (
    <div className="p-6">
      <AdminFieldList/>
    </div>
  );
}