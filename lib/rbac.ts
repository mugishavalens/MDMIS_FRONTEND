// MDMIS Role-Based Access Control definitions.
// 5-role model: system_admin (platform), org_admin (per-organisation owner,
// invites teammates), and the 3 invitable roles below. Role identity comes
// from the FastAPI backend (see ../backend/app/accounts) via auth-context;
// this file only maps a role slug to permissions/nav.

export type Role =
  | 'geologist'
  | 'compliance_manager'
  | 'mine_manager'
  | 'org_admin'
  | 'system_admin'

export interface RoleUser {
  name: string
  email: string
  role: Role
  roleLabel: string
  initials: string
  avatarUrl?: string | null
}

// Permissions per role.
export const PERMISSIONS: Record<Role, string[]> = {
  geologist: [
    'dashboard.view', 'sites.create', 'map.view', 'map.annotate', 'scans.view', 'scans.classify', 'traceability.view',
    'safety.view', 'sensors.view', 'sensors.upload',
  ],
  mine_manager: [
    'dashboard.view', 'sites.create', 'map.view', 'map.annotate', 'scans.view', 'scans.classify',
    'traceability.view', 'traceability.edit', 'transport.view', 'transport.edit', 'compliance.view',
    'safety.view', 'safety.acknowledge', 'sensors.view', 'sensors.upload', 'sensors.manage',
  ],
  compliance_manager: [
    'dashboard.view', 'compliance.view', 'compliance.submit', 'compliance.edit',
    'traceability.view', 'transport.view', 'scans.view', 'safety.view', 'sensors.view',
  ],
  org_admin: [
    'dashboard.view', 'sites.create', 'dashboard.admin', 'map.view', 'map.annotate', 'scans.view', 'scans.classify',
    'traceability.view', 'traceability.edit', 'transport.view', 'transport.edit', 'compliance.view', 'compliance.submit',
    'users.manage', 'users.invite', 'audit.view', 'safety.view', 'safety.acknowledge',
    'sensors.view', 'sensors.upload', 'sensors.manage',
  ],
  system_admin: [
    'dashboard.view', 'sites.create', 'dashboard.admin', 'map.view', 'map.edit', 'scans.view', 'scans.classify', 'scans.delete',
    'traceability.view', 'traceability.edit', 'transport.view', 'transport.edit', 'compliance.view',
    'compliance.submit', 'compliance.approve', 'users.manage', 'users.invite', 'audit.view', 'system.configure',
    'safety.view', 'safety.acknowledge', 'sensors.view', 'sensors.upload', 'sensors.manage',
  ],
}

export function can(role: Role, permission: string): boolean {
  return PERMISSIONS[role]?.includes(permission) ?? false
}

// Single source of truth for role colors — every role-tagged UI (dashboard
// greeting card, admin badges, login demo button, etc.) reads from here so
// a given role always renders in the same color everywhere.
export type RoleTone = 'danger' | 'warning' | 'info' | 'success' | 'accent'

export const ROLE_THEME: Record<Role, { tone: RoleTone; text: string; bg: string; solidBg: string }> = {
  system_admin: { tone: 'danger', text: 'text-destructive', bg: 'bg-destructive/10 border-destructive/20', solidBg: 'bg-destructive' },
  org_admin: { tone: 'accent', text: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', solidBg: 'bg-blue-500' },
  mine_manager: { tone: 'warning', text: 'text-primary', bg: 'bg-primary/10 border-primary/20', solidBg: 'bg-primary' },
  geologist: { tone: 'info', text: 'text-accent', bg: 'bg-accent/10 border-accent/20', solidBg: 'bg-accent' },
  compliance_manager: {
    tone: 'success', text: 'text-[var(--success)]', bg: 'bg-[var(--success)]/10 border-[var(--success)]/20',
    solidBg: 'bg-[var(--success)]',
  },
}

// Nav items visible per role - updated for unified map experience
export const ROLE_NAV: Record<Role, string[]> = {
  geologist: ['/dashboard', '/map', '/scans', '/sensors', '/drone-surveys', '/traceability', '/safety'],
  mine_manager: ['/dashboard', '/map', '/scans', '/sensors', '/drone-surveys', '/traceability', '/transport', '/compliance', '/safety'],
  compliance_manager: ['/dashboard', '/compliance', '/traceability', '/transport', '/scans', '/sensors', '/safety'],
  org_admin: ['/dashboard', '/map', '/scans', '/sensors', '/drone-surveys', '/traceability', '/transport', '/compliance', '/admin', '/safety'],
  system_admin: ['/dashboard', '/map', '/scans', '/sensors', '/drone-surveys', '/traceability', '/transport', '/compliance', '/admin', '/safety'],
}
