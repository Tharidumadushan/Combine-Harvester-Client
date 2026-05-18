import PricingForm from "@/components/Harvester/Pricing/PricingForm";

interface Props { params: Promise<{ id: string }> }

export default async function NewPricingPage({ params }: Props) {
    const { id } = await params;
  return <PricingForm harvesterId={id} />;
}