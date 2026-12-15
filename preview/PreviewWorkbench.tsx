import { useState } from 'react';
import {
  Columns2,
  Globe,
  Moon,
  PanelTop,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { MesaLogo } from '@/components/MesaLogo';
import { OptionsView, type OptionsSection } from '@/components/OptionsView';
import { PopupView } from '@/components/PopupView';
import { useMesa } from '@/store/MesaContext';

type PreviewLayout = 'split' | 'popup' | 'options';

const SAMPLE_URLS = [
  'https://api.internal.dev/v2/health',
  'https://github.com/noblephox/mesa',
  'https://api.staging.example.com/auth',
  'http://localhost:3000/dashboard',
  'https://us.geo-test.org/check',
  'https://news.ycombinator.com',
];

export function PreviewWorkbench() {
  const { state, activeProfile, toggleTheme, resetDemoState } = useMesa();
  const [layout, setLayout] = useState<PreviewLayout>('split');
  const [simulatedUrl, setSimulatedUrl] = useState<string>(SAMPLE_URLS[0]);
  const [optionsSection, setOptionsSection] = useState<OptionsSection>('profiles');

  const handleOpenOptionsFromPopup = (section?: OptionsSection) => {
    if (section) setOptionsSection(section);
    if (layout === 'popup') setLayout('options');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#ECEAE4] text-zinc-900 dark:bg-[#070709] dark:text-zinc-100">
      {/* Top Preview Workbench Toolbar */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-300/80 bg-white/85 px-4 py-2.5 backdrop-blur-md dark:border-zinc-800/90 dark:bg-[#0E0E11]/90">
        <div className="flex items-center gap-2.5">
          <MesaLogo className="h-6 w-6" />
          <span className="text-xs font-semibold tracking-tight">Mesa UI Preview</span>
          <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-700 dark:text-amber-400">
            :4000
          </span>
        </div>

        {/* Layout Mode Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/90 p-0.5 text-xs dark:border-zinc-800 dark:bg-[#16161A]">
          {(
            [
              { id: 'split', label: 'Split View', icon: Columns2 },
              { id: 'popup', label: 'Popup (380px)', icon: PanelTop },
              { id: 'options', label: 'Options Page', icon: SlidersHorizontal },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayout(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                layout === id
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#25252C] dark:text-zinc-50'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Simulated Active Tab URL + Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-800 dark:bg-[#141417]">
            <Globe className="h-3.5 w-3.5 text-zinc-400" />
            <select
              aria-label="Simulated active browser tab URL"
              value={simulatedUrl}
              onChange={(e) => setSimulatedUrl(e.target.value)}
              className="max-w-[210px] bg-transparent font-mono text-[11px] text-zinc-700 outline-none dark:text-zinc-200"
            >
              {SAMPLE_URLS.map((u) => (
                <option key={u} value={u} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                  {u.replace(/^https?:\/\//, '')}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle light/dark"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-300 dark:hover:text-white"
          >
            {state.preferences.theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={resetDemoState}
            title="Reset demo state"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-600 transition hover:text-zinc-900 dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-300 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </header>

      {/* Main Preview Stage */}
      <div className="flex flex-1 flex-col items-center justify-center p-6">
        {layout === 'popup' && (
          <div className="flex flex-col items-end">
            {/* Simulated browser toolbar strip above popup */}
            <div className="mb-2 flex items-center gap-2 rounded-full border border-zinc-300/80 bg-white/90 px-3 py-1.5 text-[11px] text-zinc-500 shadow-xs dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-400">
              <span className="font-mono text-[10px]">
                {simulatedUrl.replace(/^https?:\/\//, '')}
              </span>
              <span className="h-3 w-px bg-zinc-200 dark:bg-zinc-700" />
              <div className="relative flex items-center gap-1">
                <MesaLogo className="h-4 w-4" />
                {state.enabled && state.mode !== 'direct' && activeProfile && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeProfile.color }}
                  />
                )}
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-zinc-300/90 shadow-2xl shadow-black/15 dark:border-zinc-800 dark:shadow-black/60">
              <PopupView
                currentUrl={simulatedUrl}
                onOpenOptions={handleOpenOptionsFromPopup}
              />
            </div>
          </div>
        )}

        {layout === 'options' && (
          <div className="h-[calc(100vh-96px)] w-full max-w-6xl overflow-hidden rounded-2xl border border-zinc-300/90 shadow-2xl shadow-black/10 dark:border-zinc-800 dark:shadow-black/50">
            <OptionsView
              compact
              activeSection={optionsSection}
              onSectionChange={setOptionsSection}
            />
          </div>
        )}

        {layout === 'split' && (
          <div className="flex w-full max-w-[1440px] flex-col items-start gap-6 xl:flex-row">
            {/* Popup Preview Column */}
            <div className="flex shrink-0 flex-col items-center">
              <div className="mb-2 flex w-full items-center justify-between px-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Extension Popup · 380px
                </span>
                <span className="font-mono text-[10px] text-zinc-400">Synced live</span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-zinc-300/90 shadow-2xl shadow-black/15 dark:border-zinc-800 dark:shadow-black/60">
                <PopupView
                  currentUrl={simulatedUrl}
                  onOpenOptions={handleOpenOptionsFromPopup}
                />
              </div>
            </div>

            {/* Options Dashboard Column */}
            <div className="flex min-w-0 flex-1 flex-col w-full">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Options / Full Dashboard
                </span>
                <span className="font-mono text-[10px] text-zinc-400">
                  Chrome MV3 + Firefox MV3
                </span>
              </div>
              <div className="h-[640px] w-full overflow-hidden rounded-2xl border border-zinc-300/90 shadow-2xl shadow-black/10 dark:border-zinc-800 dark:shadow-black/50">
                <OptionsView
                  compact
                  activeSection={optionsSection}
                  onSectionChange={setOptionsSection}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
