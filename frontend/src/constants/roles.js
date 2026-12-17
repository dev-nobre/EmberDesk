export const ROLE_LABELS = {
  super_admin: "Super admin",
  admin: "Admin",
  agent: "Agent",
};

// Mirrors the API: super_admin manages admins and agents, admin manages agents.
export const MANAGEABLE_ROLES = {
  super_admin: ["admin", "agent"],
  admin: ["agent"],
  agent: [],
};

export const isAdminRole = (role) => role === "super_admin" || role === "admin";
