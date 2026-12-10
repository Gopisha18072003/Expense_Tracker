import { Camera, Download, FileSpreadsheet, FileText } from 'lucide-react';

export default function ProfileView({ profile, setProfile, fileInputRef, exportToExcelCsv, printMonthlyReport }) {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="p-5 rounded-3xl bg-[#10141f] border border-slate-800 space-y-4 text-center">
        <div className="relative w-20 h-20 mx-auto">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.name} className="w-20 h-20 rounded-full object-cover border-2 border-emerald-400 shadow-xl" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#161b2a] border border-slate-800 flex items-center justify-center text-xl font-bold text-emerald-400 shadow-xl">
              {profile.name.charAt(0)}
            </div>
          )}
          <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 p-2 bg-emerald-500 text-slate-950 rounded-full shadow-lg" title="Change Photo">
            <Camera size={14} />
          </button>
        </div>

        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">Display Name</label>
          <input type="text" value={profile.name} onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))} className="w-full max-w-xs mx-auto bg-[#090c15] border border-slate-800 rounded-xl px-3 py-2 text-center text-sm font-bold text-white focus:outline-none focus:border-emerald-500" />
        </div>
      </div>
    </div>
  );
}
