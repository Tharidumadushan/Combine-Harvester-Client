import HarvesterDetails from "@/components/Harvester/HarvesterDetails";

export default async function HWDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {

  // unwrap params
  const { id } = await params;

  return (
    <HarvesterDetails HarvesterId={id} />
  );
}