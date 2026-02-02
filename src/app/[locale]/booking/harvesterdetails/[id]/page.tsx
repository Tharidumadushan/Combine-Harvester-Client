export default async function HWDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}){
    const { id } = await params;
    return(
        <>
        <h1>This is Harvester detail page that users can see the details of {id} harwesters page</h1>
        </>
    )
}