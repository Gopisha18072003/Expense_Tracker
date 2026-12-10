import { Edit3, TrendingUp, X } from 'lucide-react';

export default function InvestmentModal({ editingInvestment, setEditingInvestment, handleSaveInvestmentEdit }) {
  if (!editingInvestment) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#121624] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center pb-1 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Edit Investment Details</h3>
          </div>
          <button onClick={() => setEditingInvestment(null)} className="text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Plan / SIP Name</label>
            <input type="text" value={editingInvestment.name} onChange={(e) => setEditingInvestment({ ...editingInvestment, name: e.target.value })} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-emerald-500" />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Description / Schedule</label>
            <input type="text" value={editingInvestment.desc} onChange={(e) => setEditingInvestment({ ...editingInvestment, desc: e.target.value })} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-emerald-500" placeholder="e.g. 5th Monthly Auto-debit" />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Monthly Target (₹)</label>
            <input type="number" value={editingInvestment.target} onChange={(e) => setEditingInvestment({ ...editingInvestment, target: parseFloat(e.target.value) || 0 })} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-emerald-500" />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={() => setEditingInvestment(null)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300">Cancel</button>
          <button onClick={handleSaveInvestmentEdit} className="flex-1 py-2.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-bold hover:bg-emerald-300 transition">Save Changes</button>
        </div>
      </div>
    </div>
  );
}
