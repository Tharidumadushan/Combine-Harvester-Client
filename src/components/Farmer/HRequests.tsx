import { CheckCircle, XCircle } from "lucide-react";

const HarvesterRequests: React.FC = ()=>{
    return(<div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Farmer: Jane Doe</p>
                    <p className="text-xs text-gray-500">Field: North Field (2.5 Acres)</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex items-center gap-1 bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-green-800 transition">
                      <CheckCircle className="w-3 h-3" /> Accept
                    </button>
                    <button className="flex items-center gap-1 bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-red-50 transition">
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                  </div>
                </div>
                <div className="p-6 text-center text-gray-400 text-sm italic">
                  No other pending requests.
                </div>
              </div>);
}

export default HarvesterRequests