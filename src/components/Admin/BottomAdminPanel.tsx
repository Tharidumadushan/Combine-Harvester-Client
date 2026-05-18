import { useRouter } from 'next/navigation';
import { User } from "@/types/userData"
import { Activity, BookText, Database, Map, Search, ShieldAlert, Users } from "lucide-react";
import { ActionTile } from '../Dashboards/Common/ActionTile';

interface Props {
    user: User
}

const BottomAdminPanel: React.FC = () => {
    const router = useRouter();

    return(
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                      {/* 1. Field Management Tile */}
                      <ActionTile
                        title="User Management"
                        description="Draw your field on Google Maps to calculate acreage and save GPS coordinates."
                        icon={Users}
                        colorClass="bg-green-100 text-green-700"
                        onClick={() => router.push('/en/admin/userList')}
                      />
        
                      {/* 1. Field Management Tile */}
                      <ActionTile
                        title="Field Management"
                        description="Draw your field on Google Maps to calculate acreage and save GPS coordinates."
                        icon={Map}
                        colorClass="bg-green-100 text-green-700"
                        onClick={() => router.push('/en/admin/FieldList')}
                      />
        
                      {/* 2. Harvester Search Tile */}
                      <ActionTile
                        title="Harvester Management"
                        description="Filter by District and price to book a machine for your specific time slot."
                        icon={Search}
                        colorClass="bg-blue-100 text-blue-700"
                        onClick={() => router.push('/en/admin/harvesterList')}
                      />
        
        
                      {/* 3. My Bookings Tile */}
                      <ActionTile
                        title="Booking Management"
                        description="Track status (Confirmed/Rejected) and manage your active schedule."
                        icon={BookText}
                        colorClass="bg-amber-100 text-amber-700"
                        onClick={() => router.push('/en/booking/mybookings')}
                      />

                      <ActionTile
                        title="Image Management"
                        description="Add / Edite or Remove Images"
                        icon={BookText}
                        colorClass="bg-amber-100 text-amber-700"
                        onClick={() => router.push('/en/booking/mybookings')}
                      />
                    </div>
    )
}

export default BottomAdminPanel;