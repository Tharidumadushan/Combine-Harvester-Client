// app/[locale]/dashboard/harvesters/[id]/availability/new/page.tsx

import AddAvailabilityForm from "@/components/Harvester/Availability/AddAvailabilityForm";

interface Props { params: Promise<{ id: string }> }

export default async function NewAvailabilityPage({ params }: Props) {
    const { id } = await params;
  return <AddAvailabilityForm harvesterId={id} />;
}