import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Copy,
  GitBranch,
  KeyRound,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { MesaLogo } from '@/components/MesaLogo';
import { generatePacScript, resolveRoute } from '@/lib/router';
import { PROFILE_COLORS } from '@/store/mockData';
import { useMesa } from '@/store/MesaContext';
import type { ProxyProtocol, RuleMatchType } from '@/types/mesa';

export type OptionsSection = 'profiles' | 'rules' | 'bypass' | 'activity' | 'config';

interface OptionsViewProps {
  initialSection?: OptionsSection;
  activeSection?: OptionsSection;
  onSectionChange?: (section: OptionsSection) => void;
  compact?: boolean;
}

const NAV_ITEMS: { id: OptionsSection; label: string; icon: typeof Server }[] = [
  { id: 'profiles', label: 'Profiles', icon: Server },
  { id: 'rules', label: 'Routing Rules', icon: GitBranch },
  { id: 'bypass', label: 'Bypass & Network', icon: ShieldCheck },
  { id: 'activity', label: 'Activity Log', icon: Activity },
  { id: 'config', label: 'PAC & Export', icon: Code2 },
];

export function OptionsView({
  initialSection = 'profiles',
  activeSection,
  onSectionChange,
  compact = false,
}: OptionsViewProps) {
  const {
    state,
    setActiveProfile,
    addProfile,
    deleteProfile,
    pingProfile,
    addRule,
    toggleRule,
    deleteRule,
    moveRule,
    addBypass,
    removeBypass,
    updatePreference,
    toggleTheme,
    clearActivity,
    importState,
  } = useMesa();

  const [internalSection, setInternalSection] = useState<OptionsSection>(initialSection);
  const section = activeSection ?? internalSection;
  const setSection = (next: OptionsSection) => {
    setInternalSection(next);
    onSectionChange?.(next);
  };

  // Add Profile form state
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pProtocol, setPProtocol] = useState<ProxyProtocol>('socks5');
  const [pHost, setPHost] = useState('');
  const [pPort, setPPort] = useState('1080');
  const [pRegion, setPRegion] = useState('');
  const [pUser, setPUser] = useState('');
  const [pPass, setPPass] = useState('');
  const [pColor, setPColor] = useState<string>(PROFILE_COLORS[0]);

  // Add Rule form + Route Tester state
  const [rPattern, setRPattern] = useState('');
  const [rMatchType, setRMatchType] = useState<RuleMatchType>('wildcard');
  const [rTarget, setRTarget] = useState<string>(state.activeProfileId || 'direct');
  const [rLabel, setRLabel] = useState('');
  const [testHost, setTestHost] = useState('api.internal.dev');

  // Bypass input
  const [bypassInput, setBypassInput] = useState('');

  // Activity filter
  const [activityFilter, setActivityFilter] = useState<'all' | 'proxied' | 'direct'>('all');

  // Config copy / import feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const testDecision = useMemo(() => resolveRoute(testHost, state), [testHost, state]);
  const pacScript = useMemo(() => generatePacScript(state), [state]);
  const filteredActivity = useMemo(
    () =>
      activityFilter === 'all'
        ? state.activity
        : state.activity.filter((a) => a.status === activityFilter),
    [state.activity, activityFilter],
  );

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pHost.trim()) return;
    addProfile({
      name: pName.trim(),
      protocol: pProtocol,
      host: pHost.trim(),
      port: Number(pPort) || 1080,
      region: pRegion.trim() || undefined,
      color: pColor,
      latencyMs: pHost.startsWith('127.') ? 2 : 45,
      auth: pUser.trim() ? { username: pUser.trim(), password: pPass } : undefined,
    });
    setPName('');
    setPHost('');
    setPPort('1080');
    setPRegion('');
    setPUser('');
    setPPass('');
    setShowProfileForm(false);
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rPattern.trim()) return;
    addRule({
      pattern: rPattern.trim(),
      matchType: rMatchType,
      target: rTarget,
      enabled: true,
      label: rLabel.trim() || undefined,
    });
    setRPattern('');
    setRLabel('');
  };

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const profileName = (target: string | 'direct') => {
    if (target === 'direct') return 'Direct';
    return state.profiles.find((p) => p.id === target)?.name ?? 'Unknown';
  };

  const profileColor = (target: string | 'direct') => {
    if (target === 'direct') return '#71717A';
    return state.profiles.find((p) => p.id === target)?.color ?? '#71717A';
  };

  return (
    <div
      className={`flex h-full min-h-[600px] w-full overflow-hidden bg-[#F8F7F4] text-zinc-900 dark:bg-[#0C0C0E] dark:text-zinc-100 ${
        compact ? '' : 'min-h-screen'
      }`}
    >
      {/* Left Navigation Rail */}
      <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200/80 bg-white/75 p-3.5 dark:border-zinc-800/80 dark:bg-[#111114]">
        <div className="mb-5 flex items-center justify-between px-1.5">
          <div className="flex items-center gap-2.5">
            <MesaLogo className="h-7 w-7" />
            <div>
              <div className="text-sm font-semibold tracking-tight leading-none">Mesa</div>
              <div className="mt-0.5 font-mono text-[10px] text-zinc-400">v0.1.0 · proxy</div>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle theme"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {state.preferences.theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-[#222228] dark:text-zinc-50'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-amber-400' : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-xl border border-zinc-200/80 bg-[#F8F7F4] p-3 text-[11px] dark:border-zinc-800/80 dark:bg-[#16161A]">
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">Engine Mode</span>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-400">
              {state.enabled ? state.mode : 'paused'}
            </span>
          </div>
          <p className="mt-1.5 text-zinc-500 dark:text-zinc-400">
            Chrome MV3 PAC + Firefox <code className="font-mono text-[10px]">proxy.onRequest</code>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="mesa-scroll flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl">
          {/* PROFILES SECTION */}
          {section === 'profiles' && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight">Proxy Profiles</h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Manage upstream SOCKS5, HTTP, and HTTPS proxy servers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProfileForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                >
                  {showProfileForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  {showProfileForm ? 'Cancel' : 'New Profile'}
                </button>
              </div>

              {showProfileForm && (
                <form
                  onSubmit={handleCreateProfile}
                  className="rounded-xl border border-amber-500/35 bg-white p-4 shadow-xs dark:border-amber-400/25 dark:bg-[#141417]"
                >
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Add Upstream Proxy
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Profile Name</span>
                      <input
                        required
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="e.g. Singapore Edge"
                        className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Protocol</span>
                      <select
                        value={pProtocol}
                        onChange={(e) => setPProtocol(e.target.value as ProxyProtocol)}
                        className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs uppercase outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                      >
                        <option value="socks5">SOCKS5</option>
                        <option value="https">HTTPS</option>
                        <option value="http">HTTP</option>
                        <option value="socks4">SOCKS4</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Host / IP</span>
                      <input
                        required
                        value={pHost}
                        onChange={(e) => setPHost(e.target.value)}
                        placeholder="proxy.example.com"
                        className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">Port</span>
                        <input
                          required
                          type="number"
                          value={pPort}
                          onChange={(e) => setPPort(e.target.value)}
                          className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">Region Tag</span>
                        <input
                          value={pRegion}
                          onChange={(e) => setPRegion(e.target.value)}
                          placeholder="SG · SIN"
                          className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Username (optional)</span>
                      <input
                        value={pUser}
                        onChange={(e) => setPUser(e.target.value)}
                        placeholder="auth user"
                        className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">Password (optional)</span>
                      <input
                        type="password"
                        value={pPass}
                        onChange={(e) => setPPass(e.target.value)}
                        placeholder="••••••••"
                        className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                      />
                    </label>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="mr-1 text-xs text-zinc-500">Color</span>
                      {PROFILE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setPColor(c)}
                          className={`h-5 w-5 rounded-full transition ${
                            pColor === c ? 'ring-2 ring-zinc-900 ring-offset-2 dark:ring-white dark:ring-offset-[#141417]' : ''
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
                    >
                      Save Profile
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {state.profiles.map((profile) => {
                  const isActive = profile.id === state.activeProfileId;
                  return (
                    <div
                      key={profile.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                        isActive
                          ? 'border-amber-500/45 bg-white shadow-xs dark:border-amber-400/35 dark:bg-[#16161B]'
                          : 'border-zinc-200/80 bg-white/80 dark:border-zinc-800/80 dark:bg-[#141417]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: profile.color }}
                            />
                            <span className="text-sm font-semibold">{profile.name}</span>
                          </div>
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {profile.protocol}
                          </span>
                        </div>

                        <div className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-300">
                          {profile.host}:{profile.port}
                        </div>

                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {profile.region && <span>{profile.region}</span>}
                          {profile.auth && (
                            <span className="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] dark:bg-zinc-800/80">
                              <KeyRound className="h-2.5 w-2.5" />
                              Auth
                            </span>
                          )}
                        </div>
                        {profile.notes && (
                          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                            {profile.notes}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800/70">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => pingProfile(profile.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 font-mono text-[11px] text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <RefreshCw
                              className={`h-3 w-3 ${
                                profile.latencyMs === null ? 'animate-spin text-amber-500' : ''
                              }`}
                            />
                            {profile.latencyMs === null ? '···' : `${profile.latencyMs ?? '—'}ms`}
                          </button>
                          {state.profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => deleteProfile(profile.id)}
                              title="Delete profile"
                              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition hover:bg-red-500/10 hover:text-red-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveProfile(profile.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                            isActive
                              ? 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
                          }`}
                        >
                          {isActive ? 'Active Default' : 'Set Default'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ROUTING RULES SECTION */}
          {section === 'rules' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">Routing Rules</h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Evaluated top-to-bottom in Rules mode. First matching rule wins.
                </p>
              </div>

              {/* Live Route Tester */}
              <div className="rounded-xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-[#141417]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 dark:border-zinc-800 dark:bg-[#0C0C0E]">
                    <Search className="h-3.5 w-3.5 text-zinc-400" />
                    <input
                      value={testHost}
                      onChange={(e) => setTestHost(e.target.value)}
                      placeholder="Test a domain or URL (e.g. api.internal.dev)"
                      className="w-full bg-transparent font-mono text-xs outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400">Resolves to:</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium ${
                        testDecision.kind === 'proxy'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {testDecision.kind === 'proxy' && testDecision.profile ? (
                        <>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: testDecision.profile.color }}
                          />
                          {testDecision.profile.name}
                        </>
                      ) : (
                        'Direct'
                      )}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Match reason: <span className="font-mono">{testDecision.reason}</span>
                </div>
              </div>

              {/* Quick Add Rule */}
              <form
                onSubmit={handleCreateRule}
                className="flex flex-col gap-2 rounded-xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800/80 dark:bg-[#141417]"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <select
                    value={rMatchType}
                    onChange={(e) => setRMatchType(e.target.value as RuleMatchType)}
                    className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs sm:col-span-3 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                  >
                    <option value="wildcard">wildcard</option>
                    <option value="domain">domain</option>
                    <option value="regex">regex</option>
                    <option value="cidr">cidr</option>
                  </select>
                  <input
                    required
                    value={rPattern}
                    onChange={(e) => setRPattern(e.target.value)}
                    placeholder="*.example.com"
                    className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500 sm:col-span-5 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                  />
                  <select
                    value={rTarget}
                    onChange={(e) => setRTarget(e.target.value)}
                    className="rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 text-xs sm:col-span-4 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                  >
                    <option value="direct">Direct (Bypass)</option>
                    {state.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    value={rLabel}
                    onChange={(e) => setRLabel(e.target.value)}
                    placeholder="Optional label / note (e.g. Staging cluster)"
                    className="flex-1 rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Rule
                  </button>
                </div>
              </form>

              {/* Rules List */}
              <div className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#141417]">
                {state.rules.map((rule, idx) => (
                  <div
                    key={rule.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      idx > 0 ? 'border-t border-zinc-100 dark:border-zinc-800/70' : ''
                    } ${!rule.enabled ? 'opacity-50' : ''}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleRule(rule.id)}
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                          rule.enabled
                            ? 'border-amber-500 bg-amber-500 text-zinc-950'
                            : 'border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        {rule.enabled && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                            {rule.matchType}
                          </span>
                          <span className="truncate font-mono text-xs font-medium">
                            {rule.pattern}
                          </span>
                        </div>
                        {rule.label && (
                          <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                            {rule.label}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium dark:bg-zinc-800/80">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: profileColor(rule.target) }}
                        />
                        {profileName(rule.target)}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveRule(rule.id, 'up')}
                          disabled={idx === 0}
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-25 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRule(rule.id, 'down')}
                          disabled={idx === state.rules.length - 1}
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-25 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRule(rule.id)}
                          className="rounded p-1 text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BYPASS & NETWORK SECTION */}
          {section === 'bypass' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">Bypass & Network Tweaks</h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Always-direct networks and browser privacy controls.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#141417]">
                <div className="text-xs font-semibold">Bypass List (Always Direct)</div>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Hosts, wildcards, and local CIDR blocks that never route through a proxy.
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {state.bypassList.map((entry) => (
                    <span
                      key={entry}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-[#F8F7F4] px-2.5 py-1 font-mono text-xs dark:border-zinc-800 dark:bg-[#0C0C0E]"
                    >
                      {entry}
                      <button
                        type="button"
                        onClick={() => removeBypass(entry)}
                        className="text-zinc-400 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addBypass(bypassInput);
                    setBypassInput('');
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    value={bypassInput}
                    onChange={(e) => setBypassInput(e.target.value)}
                    placeholder="Add host or CIDR (e.g. *.corp.lan)"
                    className="flex-1 rounded-lg border border-zinc-200 bg-[#F8F7F4] px-3 py-1.5 font-mono text-xs outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    Add Bypass
                  </button>
                </form>
              </div>

              <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200/80 bg-white dark:divide-zinc-800/70 dark:border-zinc-800/80 dark:bg-[#141417]">
                {(
                  [
                    {
                      key: 'remoteDns',
                      title: 'Resolve DNS remotely (SOCKS5)',
                      desc: 'Send DNS lookups through the proxy tunnel to prevent local DNS leaks.',
                    },
                    {
                      key: 'blockWebRtcLeak',
                      title: 'Restrict WebRTC IP leakage',
                      desc: 'Limit WebRTC ICE candidates to proxied interfaces when active.',
                    },
                    {
                      key: 'fallbackToDirect',
                      title: 'Fallback to Direct on proxy error',
                      desc: 'Append DIRECT fallback in generated PAC scripts if upstream is unreachable.',
                    },
                    {
                      key: 'showBadgeColor',
                      title: 'Colorize toolbar badge by profile',
                      desc: 'Tint the extension icon indicator with the active proxy color.',
                    },
                  ] as const
                ).map((item) => {
                  const checked = state.preferences[item.key];
                  return (
                    <div key={item.key} className="flex items-center justify-between gap-4 p-4">
                      <div>
                        <div className="text-[13px] font-medium">{item.title}</div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        onClick={() => updatePreference(item.key, !checked)}
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
                          checked ? 'bg-amber-500' : 'bg-zinc-300 dark:bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition ${
                            checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACTIVITY LOG SECTION */}
          {section === 'activity' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight">Activity Log</h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Recent routing decisions (simulated sample data in UI preview).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5 text-xs dark:border-zinc-800 dark:bg-[#141417]">
                    {(['all', 'proxied', 'direct'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setActivityFilter(f)}
                        className={`rounded-md px-2.5 py-1 capitalize transition ${
                          activityFilter === f
                            ? 'bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100'
                            : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearActivity}
                    className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#141417]">
                {filteredActivity.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-400">
                    No routing events recorded.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-100 text-[10px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Time</th>
                        <th className="px-4 py-2.5 font-medium">Host</th>
                        <th className="px-4 py-2.5 font-medium">Route</th>
                        <th className="px-4 py-2.5 font-medium">Reason</th>
                        <th className="px-4 py-2.5 text-right font-medium">RTT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {filteredActivity.map((item) => (
                        <tr key={item.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                          <td className="px-4 py-2.5 font-mono text-[11px] text-zinc-400">
                            {item.timestamp}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-medium">{item.host}</td>
                          <td className="px-4 py-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] dark:bg-zinc-800">
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: profileColor(item.target) }}
                              />
                              {profileName(item.target)}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">
                            {item.ruleLabel}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-zinc-500">
                            {item.latencyMs}ms
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* PAC & CONFIG SECTION */}
          {section === 'config' && (
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">PAC Preview & Backup</h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Live compiled PAC script (used for Chromium MV3) and portable JSON configuration.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#141417]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">Generated PAC Script</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('pac', pacScript)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    {copiedKey === 'pac' ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === 'pac' ? 'Copied' : 'Copy PAC'}
                  </button>
                </div>
                <pre className="mesa-scroll max-h-60 overflow-auto rounded-lg bg-zinc-950 p-3.5 font-mono text-[11px] leading-relaxed text-amber-200/90">
                  {pacScript}
                </pre>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#141417]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">Export / Import JSON</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('json', JSON.stringify(state, null, 2))}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    {copiedKey === 'json' ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === 'json' ? 'Copied JSON' : 'Copy Current Config'}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste a Mesa JSON export here to import..."
                  className="w-full rounded-lg border border-zinc-200 bg-[#F8F7F4] p-2.5 font-mono text-[11px] outline-none focus:border-amber-500 dark:border-zinc-800 dark:bg-[#0C0C0E]"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px]">
                    {importStatus && (
                      <span
                        className={
                          importStatus.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                        }
                      >
                        {importStatus.msg}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = importState(importText);
                      setImportStatus({
                        ok: res.ok,
                        msg: res.ok ? 'Configuration imported.' : (res.error ?? 'Import failed'),
                      });
                    }}
                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-amber-500 dark:text-zinc-950"
                  >
                    Import JSON
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
