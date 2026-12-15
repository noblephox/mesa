import {
  Activity,
  ArrowUpRight,
  Check,
  GitBranch,
  Globe,
  Moon,
  Plus,
  Power,
  RefreshCw,
  Shield,
  SlidersHorizontal,
  Sun,
  WifiOff,
} from 'lucide-react';
import { MesaLogo } from '@/components/MesaLogo';
import { extractHostname, resolveRoute } from '@/lib/router';
import { useMesa } from '@/store/MesaContext';
import type { RoutingMode } from '@/types/mesa';

interface PopupViewProps {
  currentUrl?: string;
  onOpenOptions?: (section?: 'profiles' | 'rules' | 'bypass' | 'activity' | 'config') => void;
}

const MODE_ITEMS: { id: RoutingMode; label: string; icon: typeof Globe }[] = [
  { id: 'direct', label: 'Direct', icon: WifiOff },
  { id: 'rules', label: 'Rules', icon: GitBranch },
  { id: 'global', label: 'Global', icon: Globe },
];

export function PopupView({
  currentUrl = 'https://api.internal.dev/v2/status',
  onOpenOptions,
}: PopupViewProps) {
  const {
    state,
    activeProfile,
    setEnabled,
    setMode,
    setActiveProfile,
    pingProfile,
    quickRouteDomain,
    toggleTheme,
  } = useMesa();

  const hostname = extractHostname(currentUrl);
  const decision = resolveRoute(currentUrl, state);
  const enabledRulesCount = state.rules.filter((r) => r.enabled).length;
  const isProxying = state.enabled && state.mode !== 'direct';

  const handleOpenOptions = (
    section?: 'profiles' | 'rules' | 'bypass' | 'activity' | 'config',
  ) => {
    if (onOpenOptions) {
      onOpenOptions(section);
      return;
    }
    const g = globalThis as unknown as {
      chrome?: { runtime?: { openOptionsPage?: () => void } };
      browser?: { runtime?: { openOptionsPage?: () => void } };
    };
    const open = g.browser?.runtime?.openOptionsPage ?? g.chrome?.runtime?.openOptionsPage;
    if (open) open();
  };

  return (
    <div className="flex w-[380px] flex-col overflow-hidden bg-[#F8F7F4] text-zinc-900 dark:bg-[#0C0C0E] dark:text-zinc-100">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-zinc-200/80 bg-white/80 px-4 py-3 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-[#141417]/90">
        <div className="flex items-center gap-2.5">
          <MesaLogo className="h-7 w-7 shrink-0" />
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold tracking-tight">Mesa</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                  isProxying
                    ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                    : 'bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isProxying ? 'bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-500'
                  }`}
                />
                {!state.enabled ? 'Paused' : state.mode}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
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
          <button
            type="button"
            onClick={() => handleOpenOptions('profiles')}
            title="Open dashboard"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEnabled(!state.enabled)}
            title={state.enabled ? 'Pause proxy' : 'Enable proxy'}
            className={`ml-1 flex h-7 w-7 items-center justify-center rounded-lg border transition ${
              state.enabled
                ? 'border-amber-500/30 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-400'
                : 'border-zinc-200 bg-zinc-100 text-zinc-400 hover:text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-200'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="mesa-scroll flex max-h-[500px] flex-col gap-3 overflow-y-auto p-3.5">
        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-200/80 bg-zinc-200/50 p-1 dark:border-zinc-800/80 dark:bg-[#141417]">
          {MODE_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = state.enabled && state.mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#232329] dark:text-zinc-50'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Active Node Status Hero */}
        <section className="rounded-xl border border-zinc-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800/90 dark:bg-[#141417]">
          {isProxying && activeProfile ? (
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-black/5 dark:ring-white/5"
                    style={{ backgroundColor: activeProfile.color }}
                  />
                  <span className="truncate text-[13px] font-semibold tracking-tight">
                    {activeProfile.name}
                  </span>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {activeProfile.protocol}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="truncate">
                    {activeProfile.host}:{activeProfile.port}
                  </span>
                  {activeProfile.region && (
                    <>
                      <span className="text-zinc-300 dark:text-zinc-700">·</span>
                      <span className="shrink-0">{activeProfile.region}</span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => pingProfile(activeProfile.id)}
                title="Test latency"
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-zinc-50 px-2 py-1 font-mono text-[11px] font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#1B1B20] dark:text-zinc-300 dark:hover:border-zinc-700"
              >
                <RefreshCw
                  className={`h-3 w-3 text-zinc-400 ${
                    activeProfile.latencyMs === null ? 'animate-spin text-amber-500' : ''
                  }`}
                />
                {activeProfile.latencyMs === null ? '···' : `${activeProfile.latencyMs}ms`}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-400">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold">Direct Connection</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {!state.enabled
                      ? 'Mesa is paused — using system network'
                      : 'All browser traffic goes direct'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Current Tab Quick Route */}
        <section className="rounded-xl border border-zinc-200/80 bg-white/80 p-3 dark:border-zinc-800/80 dark:bg-[#141417]/75">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Current Tab
            </span>
            <span
              className={`truncate text-[11px] font-medium ${
                decision.kind === 'proxy'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {decision.kind === 'proxy' && decision.profile
                ? `→ ${decision.profile.name}`
                : '→ Direct'}
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-mono text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {hostname || 'new-tab'}
              </div>
              <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {decision.reason}
              </div>
            </div>

            {hostname && (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    activeProfile && quickRouteDomain(hostname, activeProfile.id)
                  }
                  disabled={!activeProfile}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                    decision.kind === 'proxy'
                      ? 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:border-amber-500/40 hover:text-amber-700 dark:border-zinc-800 dark:bg-[#1C1C21] dark:text-zinc-300 dark:hover:text-amber-400'
                  }`}
                >
                  Proxy
                </button>
                <button
                  type="button"
                  onClick={() => quickRouteDomain(hostname, 'direct')}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                    decision.kind === 'direct' && decision.matchedRule
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#1C1C21] dark:text-zinc-300 dark:hover:text-zinc-100'
                  }`}
                >
                  Bypass
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Profiles List */}
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Proxy Profiles
            </span>
            <button
              type="button"
              onClick={() => handleOpenOptions('profiles')}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 transition hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>

          <div className="flex flex-col gap-1">
            {state.profiles.map((profile) => {
              const selected = profile.id === state.activeProfileId;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    setActiveProfile(profile.id);
                    if (state.mode === 'direct') setMode('global');
                  }}
                  className={`group flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
                    selected
                      ? 'border-amber-500/45 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-amber-400/35 dark:bg-[#18181D]'
                      : 'border-transparent bg-white/55 hover:border-zinc-200/90 hover:bg-white dark:bg-[#141417]/60 dark:hover:border-zinc-800 dark:hover:bg-[#18181D]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: profile.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                          {profile.name}
                        </span>
                        <span className="rounded bg-zinc-100 px-1 py-px font-mono text-[9px] font-medium uppercase text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                          {profile.protocol}
                        </span>
                      </div>
                      <div className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {profile.host}:{profile.port}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                      {profile.latencyMs === null
                        ? '···'
                        : profile.latencyMs !== undefined
                          ? `${profile.latencyMs}ms`
                          : '—'}
                    </span>
                    <div
                      className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${
                        selected
                          ? 'border-amber-500 bg-amber-500 text-zinc-950'
                          : 'border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t border-zinc-200/80 bg-white/80 px-4 py-2.5 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:bg-[#141417]/90 dark:text-zinc-400">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenOptions('rules')}
            className="inline-flex items-center gap-1 transition hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <GitBranch className="h-3 w-3" />
            <span>{enabledRulesCount} rules</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenOptions('activity')}
            className="inline-flex items-center gap-1 transition hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <Activity className="h-3 w-3" />
            <span>Log</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleOpenOptions('bypass')}
          className="inline-flex items-center gap-1 font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Options</span>
        </button>
      </footer>
    </div>
  );
}
