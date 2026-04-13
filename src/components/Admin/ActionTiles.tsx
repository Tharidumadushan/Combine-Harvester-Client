import { User } from "@/types/userData"
import { Settings, Users } from "lucide-react";
import { ActionTile } from "../Common/ActionTile";
import { useRouter } from 'next/navigation';

interface Props {
    user: User
}

const ActionTiles: React.FC = () => {
    const router = useRouter();
  
    return(
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Core Management & DATA</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionTile
                  title="DATA Analysis"
                  description="System Data analysis & Generate reports"
                  icon={Users}
                  colorClass="bg-green-100 text-green-700"
                  onClick={() => router.push('/en/dashboard/fields')}
                />

                <ActionTile
                  title="System Configurations"
                  description="Pricing policies, regional settings, and language packs."
                  icon={Settings}
                  colorClass="bg-green-100 text-green-700"
                  onClick={() => router.push('/en/dashboard/fields')}
                />
              </div>
            </section>
    )
}

export default ActionTiles;