export default function SettingsView({ tempKey, setTempKey, aiModel, setAiModel, setApiKey, saveSettings }) {
  return (
    <div className="p-4 rounded-3xl bg-[#10141f] border border-slate-800 space-y-4 animate-in fade-in duration-200">
      <h3 className="text-xs font-bold uppercase tracking-wider text-white">API Configuration</h3>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Gemini API Key</label>
        <input type="password" placeholder="AIzaSy..." value={tempKey} onChange={(e) => setTempKey(e.target.value)} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500" />
      </div>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Model</label>
        <select value={aiModel} onChange={(e) => setAiModel(e.target.value)} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none">
          <option value="gemini-3.7-flash">gemini-3.7-flash (Low Thinking Mode)</option>
         <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Ultra Fast / Instant)</option>
        <option value="gemini-3.8-flash">gemini-3.8-flash (Latest Generation)</option>
        </select>
      </div>
      <button onClick={saveSettings} className="w-full py-3 rounded-2xl bg-emerald-400 text-slate-950 font-bold text-xs">Save Configuration</button>
    </div>
  );
}
