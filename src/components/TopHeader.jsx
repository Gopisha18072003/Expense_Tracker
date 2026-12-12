import { ArrowLeft, Settings, User } from 'lucide-react';

export default function TopHeader({ activeTab, profile, navigateToTab, handleBackAction }) {
  return (
    <header className="px-5 pt-6 pb-3 flex items-center justify-between relative z-10">
      <div className="flex items-center gap-3">
        {activeTab !== 'dashboard' ? (
          <button onClick={handleBackAction} className="p-2 -ml-2 rounded-xl bg-[#141824] text-slate-300">
            <ArrowLeft size={18} />
          </button>
        ) : (
          <button type="button" onClick={() => navigateToTab('profile')} aria-label="Open profile" className="relative cursor-pointer group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            {profile.photo ? (
              <img src={profile.photo} alt={profile.name} className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500/50" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#161b2a] border border-slate-800 flex items-center justify-center text-sm font-bold text-emerald-400">
                {profile.name.charAt(0)}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 text-slate-950">
              <User size={10} />
            </div>
          </button>
        )}

        <button type="button" onClick={() => navigateToTab('profile')} className="cursor-pointer text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Personal Account</p>
          <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">{profile.name}</h2>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigateToTab('settings')} aria-label="Open settings" className="p-2.5 rounded-full bg-[#131722] text-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <Settings size={17} />
        </button>
      </div>
    </header>
  );
}
