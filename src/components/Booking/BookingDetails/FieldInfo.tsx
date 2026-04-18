import { Field } from "@/types/field";
import { MapIcon } from "lucide-react"

interface Props {
    field: Field;
}

const FieldInfo:React.FC<Props> = ({field})=>{
    return(<section className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">

                {/* MAP WINDOW */}
                <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-200 relative flex items-center justify-center">
                    <MapIcon size={32} className="text-gray-400" />
                    <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-lg shadow text-xs font-bold text-aswenna-green">
                        Map Preview
                    </div>
                </div>

                {/* FIELD INFO */}
                <div className="p-5">
                    <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-1">Field Target</h2>
                    <p className="text-lg font-bold text-aswenna-navy">{field?.field_name}</p>
                    <div className="flex justify-between items-center mt-4">
                        <span className="text-gray-400 text-xs font-semibold">Area</span>
                        <span className="text-aswenna-green font-black">{field?.calculated_area_acres} acres</span>
                    </div>
                </div>
            </section>)
}

export default FieldInfo