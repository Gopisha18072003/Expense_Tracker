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
              <div className="w-10 h-10 rounded-full bg-[#e8f5ee] border border-[#b9dfc9] flex items-center justify-center text-sm font-bold text-[#137b57]">
                {profile.name.charAt(0)}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-[#16865f] rounded-full p-0.5 text-white ring-2 ring-[#f3f6f2]">
              <User size={10} />
            </div>
          </button>
        )}

        <button type="button" onClick={() => navigateToTab('profile')} className="cursor-pointer text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <p className="text-[10px] uppercase tracking-[.14em] text-[#718078] font-bold">Personal Account</p>
          <h2 className="text-sm font-bold text-[#1c2c24] flex items-center gap-1.5">{profile.name}</h2>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigateToTab('settings')} aria-label="Open settings" className="p-2.5 rounded-full bg-white text-[#526158] border border-[#e1e9e2] hover:text-[#137b57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
          <Settings size={17} />
        </button>
      </div>
    </header>
  );
}
