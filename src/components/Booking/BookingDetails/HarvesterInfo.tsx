import { Harvester } from "@/types/harvester"
import { Tractor } from "lucide-react"

interface Props {
    Harvester: Harvester
}

const HarvesterInfo:React.FC<Props> = ({Harvester})=>{
    return(<section className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                {/* IMAGE */}
                <div className="h-100 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <img
                            src="https://blog.machinefinder.com/wp-content/uploads/2019/07/tseries-combine-r2C001197-1024x576.jpg"
                            className="w-full h-full object-cover transition-opacity duration-500"
                            alt="Harvester"
                        />
                </div>

                {/* INFO */}
                <div className="p-5">
                    <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-1">
                        Assigned Harvester
                    </h2>
                    <p className="text-lg font-bold text-aswenna-navy">
                        {Harvester.model_name}
                    </p>
                    <div className="flex justify-between mt-3">
                        <span className="text-gray-400 text-xs font-semibold"> Capacity</span>
                        <span className="text-aswenna-green font-black">{Harvester.capacity}/hr</span>
                    </div>

                    <p className="text-xs text-gray-500 mt-3 line-clamp-2">
                        {Harvester.description}
                    </p>
                </div>
            </section>)
}

export default HarvesterInfo