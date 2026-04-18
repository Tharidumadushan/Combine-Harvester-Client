import BookingDetails from "@/components/Booking/BookingDetails/BookingDetails";
import HarvesterDetails from "@/components/Harvester/HarvesterDetails";

export default async function BookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}){
    const { id } = await params;
    return(
        <>
        <BookingDetails bookingId={id}/>
        </>
    )
}