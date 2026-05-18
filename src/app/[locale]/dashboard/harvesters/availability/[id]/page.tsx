// app/[locale]/dashboard/harvesters/[id]/availability/page.tsx

import AvailabilityList from "@/components/Harvester/Availability/AvailabilityList";

interface Props { params: Promise<{ id: string }> }

export default async function AvailabilityPage({ params }: Props) {
    const { id } = await params;
  return <AvailabilityList harvesterId={id} />;
}