import PricingList from "@/components/Harvester/Pricing/PricingList";

interface Props { params: Promise<{ id: string }> }

export default async function PricingPage({ params }: Props) {
    const { id } = await params;
  return <PricingList harvesterId={id} />;
}