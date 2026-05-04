import CreateNewBooking from "@/components/Booking/CreateBooking/CreateNewBooking";

export default async function CreateBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}){
    const {id} = await params;
    return(
        <CreateNewBooking HarvesterId={id}/>
    )
}