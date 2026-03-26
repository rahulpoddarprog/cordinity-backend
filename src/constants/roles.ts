export const ROLE = {
  USER: "user",
  VOLUNTEER: "volunteer",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export type RoleType = typeof ROLE[keyof typeof ROLE];

// Define what roles are permitted to log in to specific portals
export const PORTAL_ACCESS = {
  BASIC_LOGIN: [ROLE.USER],
  VOLUNTEER_LOGIN: [ROLE.VOLUNTEER],
  ADMIN_LOGIN: [ROLE.ADMIN, ROLE.SUPER_ADMIN],
} as const;
