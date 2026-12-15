import type { MesaState, ProxyProfile, RouteDecision, RoutingRule } from '@/types/mesa';

export function extractHostname(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  try {
    const withScheme = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
    return new URL(withScheme).hostname.toLowerCase();
  } catch {
    return trimmed.replace(/\/.*$/, '').replace(/:.*$/, '').toLowerCase();
  }
}

function wildcardToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`, 'i');
}

function matchesBypass(hostname: string, bypassList: string[]): string | null {
  for (const entry of bypassList) {
    const clean = entry.trim().toLowerCase();
    if (!clean) continue;
    if (clean === hostname) return entry;
    if (clean.startsWith('*.') && (hostname === clean.slice(2) || hostname.endsWith(clean.slice(1)))) {
      return entry;
    }
    if (clean.includes('/')) {
      const prefix = clean.split('/')[0].split('.').slice(0, 2).join('.') + '.';
      if (hostname.startsWith(prefix)) return entry;
    }
  }
  return null;
}

export function matchesRule(hostname: string, rule: RoutingRule): boolean {
  const pattern = rule.pattern.trim();
  if (!pattern || !hostname) return false;

  switch (rule.matchType) {
    case 'domain': {
      const target = pattern.toLowerCase();
      return hostname === target || hostname.endsWith(`.${target}`);
    }
    case 'wildcard': {
      if (pattern.startsWith('*.')) {
        const bare = pattern.slice(2).toLowerCase();
        if (hostname === bare) return true;
      }
      return wildcardToRegex(pattern).test(hostname);
    }
    case 'regex': {
      try {
        return new RegExp(pattern, 'i').test(hostname);
      } catch {
        return false;
      }
    }
    case 'cidr': {
      const prefix = pattern.split('/')[0].split('.').slice(0, 2).join('.') + '.';
      return hostname.startsWith(prefix);
    }
  }
}

export function resolveRoute(hostOrUrl: string, state: MesaState): RouteDecision {
  const hostname = extractHostname(hostOrUrl);
  const findProfile = (id: string): ProxyProfile | undefined =>
    state.profiles.find((p) => p.id === id);

  if (!state.enabled || state.mode === 'direct') {
    return {
      kind: 'direct',
      reason: !state.enabled ? 'Proxy paused' : 'Direct mode active',
    };
  }

  const bypassMatch = matchesBypass(hostname, state.bypassList);
  if (bypassMatch) {
    return {
      kind: 'direct',
      reason: `Bypassed (${bypassMatch})`,
    };
  }

  if (state.mode === 'global') {
    const active = findProfile(state.activeProfileId);
    if (active) {
      return {
        kind: 'proxy',
        profile: active,
        reason: 'Global proxy',
      };
    }
    return { kind: 'direct', reason: 'No active profile selected' };
  }

  // Smart Rules mode
  for (const rule of state.rules) {
    if (!rule.enabled) continue;
    if (matchesRule(hostname, rule)) {
      if (rule.target === 'direct') {
        return {
          kind: 'direct',
          reason: rule.label ? `Rule: ${rule.label}` : `Rule: ${rule.pattern}`,
          matchedRule: rule,
        };
      }
      const targetProfile = findProfile(rule.target);
      if (targetProfile) {
        return {
          kind: 'proxy',
          profile: targetProfile,
          reason: rule.label ? `Rule: ${rule.label}` : `Rule: ${rule.pattern}`,
          matchedRule: rule,
        };
      }
    }
  }

  return {
    kind: 'direct',
    reason: 'Default direct (no rule matched)',
  };
}

export function generatePacScript(state: MesaState): string {
  const formatProxy = (p: ProxyProfile) => {
    const scheme =
      p.protocol === 'socks5'
        ? 'SOCKS5'
        : p.protocol === 'socks4'
          ? 'SOCKS'
          : p.protocol === 'https'
            ? 'HTTPS'
            : 'PROXY';
    const fallback = state.preferences.fallbackToDirect ? '; DIRECT' : '';
    return `${scheme} ${p.host}:${p.port}${fallback}`;
  };

  if (!state.enabled || state.mode === 'direct') {
    return `function FindProxyForURL(url, host) {\n  return "DIRECT";\n}`;
  }

  const bypassChecks = state.bypassList
    .map((b) => `  if (shExpMatch(host, ${JSON.stringify(b)})) return "DIRECT";`)
    .join('\n');

  if (state.mode === 'global') {
    const active = state.profiles.find((p) => p.id === state.activeProfileId);
    const proxyStr = active ? formatProxy(active) : 'DIRECT';
    return `function FindProxyForURL(url, host) {\n${bypassChecks}\n  return ${JSON.stringify(proxyStr)};\n}`;
  }

  const ruleChecks = state.rules
    .filter((r) => r.enabled)
    .map((r) => {
      const targetProfile =
        r.target === 'direct' ? null : state.profiles.find((p) => p.id === r.target);
      const result = targetProfile ? formatProxy(targetProfile) : 'DIRECT';
      const cond =
        r.matchType === 'regex'
          ? `new RegExp(${JSON.stringify(r.pattern)}, "i").test(host)`
          : r.matchType === 'domain'
            ? `dnsDomainIs(host, ${JSON.stringify(r.pattern)})`
            : `shExpMatch(host, ${JSON.stringify(r.pattern)})`;
      return `  if (${cond}) return ${JSON.stringify(result)};`;
    })
    .join('\n');

  return `function FindProxyForURL(url, host) {\n${bypassChecks}\n\n${ruleChecks}\n\n  return "DIRECT";\n}`;
}
