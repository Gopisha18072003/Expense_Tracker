import { Send, Sparkles } from 'lucide-react';

export default function ChatView({ messages, chatInput, setChatInput, isThinking, handleSendChat }) {
  return (
    <div className="flex flex-col h-[74vh] animate-in fade-in duration-200">
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-2">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3.5 rounded-3xl max-w-[85%] text-xs leading-relaxed ${m.sender === 'user' ? 'bg-emerald-500 text-slate-950 font-medium rounded-br-xs' : 'bg-[#10141f] border border-slate-800 text-slate-200 rounded-bl-xs'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="p-3 rounded-2xl bg-[#10141f] border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <Sparkles size={14} className="animate-spin text-emerald-400" /> Calculating allocations...
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 flex gap-2">
        <input type="text" placeholder="e.g. Shift 300 from dining to groceries..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendChat()} className="flex-1 bg-[#10141f] border border-slate-800 rounded-2xl px-3.5 text-xs text-white focus:outline-none focus:border-emerald-500" />
        <button onClick={handleSendChat} className="p-3 rounded-2xl bg-emerald-400 text-slate-950 font-bold active:scale-95 transition"><Send size={16} /></button>
      </div>
    </div>
  );
}
