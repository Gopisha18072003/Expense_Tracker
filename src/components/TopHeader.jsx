import { ArrowLeft, BellRing, Settings, User } from 'lucide-react';

export default function TopHeader({ activeTab, profile, navigateToTab, handleBackAction, smsQueue }) {
  return (
    <header className="px-5 pt-6 pb-3 flex items-center justify-between relative z-10">
      <div className="flex items-center gap-3">
        {activeTab !== 'dashboard' ? (
          <button onClick={handleBackAction} className="p-2 -ml-2 rounded-xl bg-[#141824] text-slate-300">
            <ArrowLeft size={18} />
          </button>
        ) : (
          <div onClick={() => navigateToTab('profile')} className="relative cursor-pointer group">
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
          </div>
        )}

        <div onClick={() => navigateToTab('profile')} className="cursor-pointer">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Personal Account</p>
          <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">{profile.name}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => navigateToTab('sms')} className="relative p-2.5 rounded-full bg-[#131722] text-slate-300 hover:text-white">
          <BellRing size={17} />
          {smsQueue.length > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-[#090c15]" />
          )}
        </button>
        <button onClick={() => navigateToTab('settings')} className="p-2.5 rounded-full bg-[#131722] text-slate-300 hover:text-white">
          <Settings size={17} />
        </button>
      </div>
    </header>
  );
}
