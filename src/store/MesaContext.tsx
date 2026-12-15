import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_MESA_STATE } from '@/store/mockData';
import type {
  MesaPreferences,
  MesaState,
  ProxyProfile,
  RoutingMode,
  RoutingRule,
  ThemePreference,
} from '@/types/mesa';

const STORAGE_KEY = 'mesa_state_v1';

interface ChromeStorageLike {
  local: {
    get: (key: string) => Promise<Record<string, unknown>>;
    set: (items: Record<string, unknown>) => Promise<void>;
  };
}

function getExtensionStorage(): ChromeStorageLike | null {
  const g = globalThis as unknown as {
    browser?: { storage?: ChromeStorageLike };
    chrome?: { storage?: ChromeStorageLike };
  };
  if (g.browser?.storage?.local) return g.browser.storage;
  if (g.chrome?.storage?.local) return g.chrome.storage;
  return null;
}

interface MesaContextValue {
  state: MesaState;
  activeProfile: ProxyProfile | undefined;
  setEnabled: (enabled: boolean) => void;
  setMode: (mode: RoutingMode) => void;
  setActiveProfile: (id: string) => void;
  addProfile: (profile: Omit<ProxyProfile, 'id'>) => void;
  updateProfile: (id: string, patch: Partial<Omit<ProxyProfile, 'id'>>) => void;
  deleteProfile: (id: string) => void;
  pingProfile: (id: string) => void;
  addRule: (rule: Omit<RoutingRule, 'id'>) => void;
  toggleRule: (id: string) => void;
  deleteRule: (id: string) => void;
  moveRule: (id: string, direction: 'up' | 'down') => void;
  quickRouteDomain: (hostname: string, target: string | 'direct') => void;
  addBypass: (entry: string) => void;
  removeBypass: (entry: string) => void;
  updatePreference: <K extends keyof MesaPreferences>(key: K, value: MesaPreferences[K]) => void;
  toggleTheme: () => void;
  clearActivity: () => void;
  importState: (rawJson: string) => { ok: boolean; error?: string };
  resetDemoState: () => void;
}

const MesaContext = createContext<MesaContextValue | null>(null);

function loadLocalInitial(): MesaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MesaState>;
      if (parsed && Array.isArray(parsed.profiles) && Array.isArray(parsed.rules)) {
        return {
          ...INITIAL_MESA_STATE,
          ...parsed,
          preferences: {
            ...INITIAL_MESA_STATE.preferences,
            ...(parsed.preferences ?? {}),
          },
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_MESA_STATE;
}

export function MesaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MesaState>(loadLocalInitial);

  // Hydrate from browser extension storage when running inside Chrome/Firefox
  useEffect(() => {
    const extStorage = getExtensionStorage();
    if (!extStorage) return;
    extStorage.local
      .get(STORAGE_KEY)
      .then((res) => {
        const stored = res?.[STORAGE_KEY] as Partial<MesaState> | undefined;
        if (stored && Array.isArray(stored.profiles)) {
          setState((prev) => ({
            ...prev,
            ...stored,
            preferences: { ...prev.preferences, ...(stored.preferences ?? {}) },
          }));
        }
      })
      .catch(() => {});
  }, []);

  // Persist state on change
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    const extStorage = getExtensionStorage();
    if (extStorage) {
      extStorage.local.set({ [STORAGE_KEY]: state }).catch(() => {});
    }
  }, [state]);

  // Sync dark mode class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  const setEnabled = useCallback((enabled: boolean) => {
    setState((s) => ({ ...s, enabled }));
  }, []);

  const setMode = useCallback((mode: RoutingMode) => {
    setState((s) => ({ ...s, mode, enabled: mode === 'direct' ? s.enabled : true }));
  }, []);

  const setActiveProfile = useCallback((id: string) => {
    setState((s) => ({ ...s, activeProfileId: id }));
  }, []);

  const addProfile = useCallback((profile: Omit<ProxyProfile, 'id'>) => {
    const id = `profile-${Date.now().toString(36)}`;
    setState((s) => ({
      ...s,
      profiles: [...s.profiles, { ...profile, id }],
      activeProfileId: s.activeProfileId || id,
    }));
  }, []);

  const updateProfile = useCallback((id: string, patch: Partial<Omit<ProxyProfile, 'id'>>) => {
    setState((s) => ({
      ...s,
      profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setState((s) => {
      const remaining = s.profiles.filter((p) => p.id !== id);
      const nextActive =
        s.activeProfileId === id ? (remaining[0]?.id ?? '') : s.activeProfileId;
      return {
        ...s,
        profiles: remaining,
        activeProfileId: nextActive,
        rules: s.rules.map((r) => (r.target === id ? { ...r, target: 'direct' } : r)),
      };
    });
  }, []);

  const pingProfile = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      profiles: s.profiles.map((p) => (p.id === id ? { ...p, latencyMs: null } : p)),
    }));
    window.setTimeout(() => {
      setState((s) => ({
        ...s,
        profiles: s.profiles.map((p) => {
          if (p.id !== id) return p;
          const base = p.host.startsWith('127.') ? 2 : 25 + Math.floor(Math.random() * 95);
          return { ...p, latencyMs: base };
        }),
      }));
    }, 380);
  }, []);

  const addRule = useCallback((rule: Omit<RoutingRule, 'id'>) => {
    const id = `rule-${Date.now().toString(36)}`;
    setState((s) => ({
      ...s,
      rules: [{ ...rule, id }, ...s.rules],
    }));
  }, []);

  const toggleRule = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      rules: s.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  }, []);

  const deleteRule = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      rules: s.rules.filter((r) => r.id !== id),
    }));
  }, []);

  const moveRule = useCallback((id: string, direction: 'up' | 'down') => {
    setState((s) => {
      const idx = s.rules.findIndex((r) => r.id === id);
      if (idx === -1) return s;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= s.rules.length) return s;
      const next = [...s.rules];
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return { ...s, rules: next };
    });
  }, []);

  const quickRouteDomain = useCallback((hostname: string, target: string | 'direct') => {
    const clean = hostname.trim().toLowerCase();
    if (!clean) return;
    setState((s) => {
      const existingIdx = s.rules.findIndex(
        (r) => r.matchType === 'domain' && r.pattern.toLowerCase() === clean,
      );
      const nextRules = [...s.rules];
      if (existingIdx >= 0) {
        nextRules[existingIdx] = {
          ...nextRules[existingIdx],
          target,
          enabled: true,
        };
      } else {
        nextRules.unshift({
          id: `rule-${Date.now().toString(36)}`,
          pattern: clean,
          matchType: 'domain',
          target,
          enabled: true,
          label: target === 'direct' ? 'Quick bypass' : 'Quick proxy',
        });
      }
      return {
        ...s,
        enabled: true,
        mode: 'rules',
        rules: nextRules,
      };
    });
  }, []);

  const addBypass = useCallback((entry: string) => {
    const clean = entry.trim();
    if (!clean) return;
    setState((s) =>
      s.bypassList.includes(clean) ? s : { ...s, bypassList: [...s.bypassList, clean] },
    );
  }, []);

  const removeBypass = useCallback((entry: string) => {
    setState((s) => ({
      ...s,
      bypassList: s.bypassList.filter((item) => item !== entry),
    }));
  }, []);

  const updatePreference = useCallback(
    <K extends keyof MesaPreferences>(key: K, value: MesaPreferences[K]) => {
      setState((s) => ({
        ...s,
        preferences: { ...s.preferences, [key]: value },
      }));
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    setState((s) => {
      const next: ThemePreference = s.preferences.theme === 'dark' ? 'light' : 'dark';
      return { ...s, preferences: { ...s.preferences, theme: next } };
    });
  }, []);

  const clearActivity = useCallback(() => {
    setState((s) => ({ ...s, activity: [] }));
  }, []);

  const importState = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<MesaState>;
      if (!parsed || !Array.isArray(parsed.profiles) || !Array.isArray(parsed.rules)) {
        return { ok: false, error: 'Invalid Mesa configuration JSON.' };
      }
      setState((prev) => ({
        ...prev,
        ...parsed,
        preferences: { ...prev.preferences, ...(parsed.preferences ?? {}) },
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON.' };
    }
  }, []);

  const resetDemoState = useCallback(() => {
    setState(INITIAL_MESA_STATE);
  }, []);

  const activeProfile = state.profiles.find((p) => p.id === state.activeProfileId);

  return (
    <MesaContext.Provider
      value={{
        state,
        activeProfile,
        setEnabled,
        setMode,
        setActiveProfile,
        addProfile,
        updateProfile,
        deleteProfile,
        pingProfile,
        addRule,
        toggleRule,
        deleteRule,
        moveRule,
        quickRouteDomain,
        addBypass,
        removeBypass,
        updatePreference,
        toggleTheme,
        clearActivity,
        importState,
        resetDemoState,
      }}
    >
      {children}
    </MesaContext.Provider>
  );
}

export function useMesa() {
  const ctx = useContext(MesaContext);
  if (!ctx) throw new Error('useMesa must be used inside MesaProvider');
  return ctx;
}
