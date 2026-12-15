export type ProxyProtocol = 'socks5' | 'https' | 'http' | 'socks4';

export type RoutingMode = 'direct' | 'rules' | 'global';

export type RuleMatchType = 'domain' | 'wildcard' | 'regex' | 'cidr';

export type ThemePreference = 'light' | 'dark';

export interface ProxyAuth {
  username: string;
  password: string;
}

export interface ProxyProfile {
  id: string;
  name: string;
  protocol: ProxyProtocol;
  host: string;
  port: number;
  color: string;
  region?: string;
  latencyMs?: number | null;
  auth?: ProxyAuth;
  notes?: string;
}

export interface RoutingRule {
  id: string;
  pattern: string;
  matchType: RuleMatchType;
  /** Profile ID or 'direct' for explicit bypass */
  target: string | 'direct';
  enabled: boolean;
  label?: string;
}

export interface MesaPreferences {
  remoteDns: boolean;
  blockWebRtcLeak: boolean;
  fallbackToDirect: boolean;
  showBadgeColor: boolean;
  theme: ThemePreference;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  host: string;
  target: string | 'direct';
  ruleLabel: string;
  latencyMs: number;
  status: 'proxied' | 'direct' | 'error';
}

export interface MesaState {
  enabled: boolean;
  mode: RoutingMode;
  activeProfileId: string;
  profiles: ProxyProfile[];
  rules: RoutingRule[];
  bypassList: string[];
  preferences: MesaPreferences;
  activity: ActivityEntry[];
}

export interface RouteDecision {
  kind: 'direct' | 'proxy';
  profile?: ProxyProfile;
  reason: string;
  matchedRule?: RoutingRule;
}
