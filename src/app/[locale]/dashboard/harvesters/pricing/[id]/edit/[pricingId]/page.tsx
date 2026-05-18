import PricingForm from "@/components/Harvester/Pricing/PricingForm";

interface Props { params: Promise<{ id: string, pricingId: string }> }

export default async function NewAvailabilityPage({ params }: Props) {
    const { id,pricingId } = await params;
  return <PricingForm harvesterId={id} pricingId={pricingId} />;
}