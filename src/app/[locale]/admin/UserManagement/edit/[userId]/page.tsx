import EditUserPage from "@/components/Admin/UserManagement/EditUserPage";

interface Props {
  params: Promise<{
    userId: string;
  }>;
}

export default async function EditUser({ params }: Props) {
  const { userId } = await params;

  return <EditUserPage userId={userId} />;
}