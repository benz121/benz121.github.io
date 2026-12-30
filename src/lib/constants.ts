export const OS_TAGS = ["windows", "linux", "macos", "cloud", "multi"] as const;
export type OsTag = (typeof OS_TAGS)[number];

export const OS_LABELS: Record<OsTag, string> = {
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
  cloud: "Cloud",
  multi: "Multi-OS",
};

export const BLOG_CATEGORIES = [
  "Forensics",
  "Event Logs",
  "Pentesting",
  "Cloud Security",
  "Cloud Architecture",
  "Cloud Investigation",
] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export const DOC_CATEGORIES = ["overview", "event-logs", "mitre-attack"] as const;
export type DocCategory = (typeof DOC_CATEGORIES)[number];

export interface MitreTacticInfo {
  slug: string;
  id: string;
  name: string;
  label: string;
  summary: string;
}

export const MITRE_TACTICS: MitreTacticInfo[] = [
  {
    slug: "01-reconnaissance",
    id: "TA0043",
    name: "Reconnaissance",
    label: "TA0043 Reconnaissance",
    summary: "Information gathering before initial contact. Mostly external, with limited endpoint traces.",
  },
  {
    slug: "02-resource-development",
    id: "TA0042",
    name: "Resource Development",
    label: "TA0042 Resource Development",
    summary: "Infrastructure and tooling setup prior to intrusion. Limited direct host artifacts.",
  },
  {
    slug: "03-initial-access",
    id: "TA0001",
    name: "Initial Access",
    label: "TA0001 Initial Access",
    summary: "Artifacts left when a payload, link, or login first reaches a host.",
  },
  {
    slug: "04-execution",
    id: "TA0002",
    name: "Execution",
    label: "TA0002 Execution",
    summary: "Evidence that a binary, script, or command ran on Windows.",
  },
  {
    slug: "05-persistence",
    id: "TA0003",
    name: "Persistence",
    label: "TA0003 Persistence",
    summary: "Autostart mechanisms used to survive reboots, logoffs, or credential changes.",
  },
  {
    slug: "06-privilege-escalation",
    id: "TA0004",
    name: "Privilege Escalation",
    label: "TA0004 Privilege Escalation",
    summary: "Traces of gaining higher permissions such as local admin or SYSTEM.",
  },
  {
    slug: "07-defense-evasion",
    id: "TA0005",
    name: "Defense Evasion",
    label: "TA0005 Defense Evasion",
    summary: "Signals of log clearing, timestamp tampering, or disabling defenses.",
  },
  {
    slug: "08-credential-access",
    id: "TA0006",
    name: "Credential Access",
    label: "TA0006 Credential Access",
    summary: "Artifacts showing attempts to dump hashes, tokens, or saved passwords.",
  },
  {
    slug: "09-discovery",
    id: "TA0007",
    name: "Discovery",
    label: "TA0007 Discovery",
    summary: "Folder browsing, host enumeration, and user activity traces.",
  },
  {
    slug: "10-lateral-movement",
    id: "TA0008",
    name: "Lateral Movement",
    label: "TA0008 Lateral Movement",
    summary: "Evidence of pivoting across hosts over RDP, SMB, or WinRM.",
  },
  {
    slug: "11-collection",
    id: "TA0009",
    name: "Collection",
    label: "TA0009 Collection",
    summary: "Local data staging, archives, and clipboard or screen capture traces.",
  },
  {
    slug: "12-command-and-control",
    id: "TA0011",
    name: "Command and Control",
    label: "TA0011 Command and Control",
    summary: "DNS, proxy, and network configuration artifacts showing C2 channels.",
  },
  {
    slug: "13-exfiltration",
    id: "TA0010",
    name: "Exfiltration",
    label: "TA0010 Exfiltration",
    summary: "Removable media, sync clients, and outbound transfer indicators.",
  },
  {
    slug: "14-impact",
    id: "TA0040",
    name: "Impact",
    label: "TA0040 Impact",
    summary: "Volume shadow copy deletion, ransom notes, and destructive system changes.",
  },
];

export const SITE_CONFIG = {
  title: "LethalDFIR",
  tagline: "DFIR Notes, MITRE ATT&CK Artifacts & Security Write-ups",
  description:
    "Practical cybersecurity documentation and investigation blog covering Windows Event Logs, MITRE ATT&CK forensic artifacts, pentesting, and cloud security.",
  repoUrl: "https://github.com/benz121/benz121.github.io",
};
