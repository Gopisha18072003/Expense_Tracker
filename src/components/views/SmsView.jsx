import { CheckCircle2, Trash2 } from 'lucide-react';

export default function SmsView({ smsQueue, setSmsQueue, setActiveReviewItem }) {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 flex justify-between items-center">
        <div>
          <h3 className="text-xs font-bold uppercase text-white">Bank SMS Approvals</h3>
          <p className="text-[10px] text-slate-400">{smsQueue.length} messages waiting</p>
        </div>
        <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">{smsQueue.length}</span>
      </div>

      {smsQueue.length === 0 ? (
        <div className="p-8 text-center rounded-3xl bg-[#10141f]/40 border border-dashed border-slate-800 space-y-1">
          <CheckCircle2 size={28} className="mx-auto text-emerald-400/60" />
          <p className="text-xs font-semibold text-slate-300">Queue is Clear</p>
          <p className="text-[10px] text-slate-500">Incoming debit and credit messages will queue up here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {smsQueue.map((item) => (
            <div key={item.id} className="p-3.5 rounded-2xl bg-[#10141f] border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5"><span className={item.type === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'}>{item.type === 'CREDIT' ? '+' : '-'} ₹{item.amount}</span><span>• {item.merchant}</span></p>
                  <p className="text-[10px] text-slate-400">{item.bank} • {item.mode === 'CREDIT_CARD' ? 'Credit Card' : 'UPI'}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setSmsQueue(prev => prev.filter(q => q.id !== item.id))} className="p-1.5 text-slate-500 hover:text-rose-400"><Trash2 size={15} /></button>
                  <button onClick={() => setActiveReviewItem(item)} className="px-2.5 py-1 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs">Confirm</button>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 italic bg-[#090c15] p-2 rounded-xl">"{item.raw}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
