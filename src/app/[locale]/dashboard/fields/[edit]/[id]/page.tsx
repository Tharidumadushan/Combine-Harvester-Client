import AddEditeField from "@/components/Farmer/AddEditeField";

//http://localhost:3000/en/dashboard/fields/new
export default async function EditFieldPage({ 
  params 
}: { 
  params: Promise<{ edit:string, id: string }> 
}) {
  const { id, edit } = await params;
  console.log(edit)

  return (
    <div className="p-6">
      <AddEditeField fieldId={id} isEdit={true} />
    </div>
  );
}