export default function SettingsView({ apiBaseUrl, setApiBaseUrl, aiModel, setAiModel, saveSettings, testBackendConnection, backendStatus, isCheckingBackend }) {
  return (
    <div data-screen="settings" className="space-y-5 pb-8 animate-in fade-in duration-200">
      <div className="px-1"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-700">Preferences</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Settings</h1><p className="mt-1 text-xs text-slate-500">Manage your AI connection and app preferences.</p></div>
      <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-white">AI Backend Configuration</h3>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Backend API URL</label>
        <input
          type="url"
          placeholder="Leave blank for local development"
          value={apiBaseUrl}
          onChange={(e) => setApiBaseUrl(e.target.value)}
          className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
        />
        <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
          Leave this blank while using the Vite development server. For a deployed Android app, enter your hosted backend URL (for example, https://your-api.example.com).
        </p>
      </div>
      <div>
        <label className="text-xs text-slate-400 block mb-1">Gemini model</label>
        <select value={aiModel} onChange={(e) => setAiModel(e.target.value)} className="w-full bg-[#090c15] border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none">
          <option value="gemini-3.8-flash">Gemini 3.8 Flash (Recommended)</option>
          <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite (Faster / Lightweight)</option>
        </select>
      </div>
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
        <p className="text-[11px] text-emerald-300 font-semibold">Your Gemini key is now server-side</p>
        <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
          The app no longer asks for or stores your Gemini API key. Configure GEMINI_API_KEY in your backend host's environment variables instead.
        </p>
      </div>
      <button onClick={saveSettings} className="w-full py-3 rounded-2xl bg-emerald-400 text-slate-950 font-bold text-xs">Save Backend Settings</button>
      <button onClick={testBackendConnection} disabled={isCheckingBackend} className="w-full py-3 rounded-2xl bg-slate-800 text-white font-bold text-xs disabled:opacity-50">
        {isCheckingBackend ? 'Testing connection…' : 'Test Backend Connection'}
      </button>
      {backendStatus && <p role="status" className="text-[10px] text-slate-300 leading-relaxed break-words">{backendStatus}</p>}
      </section>
    </div>
  );
}
