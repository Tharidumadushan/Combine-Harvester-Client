import AddEditHarvester from "@/components/Owner/AddEditeHarvester";

export default async function EditHarvesterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="p-6">
      <AddEditHarvester isEdit={true} harvesterId={ id} />
    </div>
  );
}