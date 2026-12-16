const adminRoles = ["super_admin", "admin"];

export const isAdmin = (user) => adminRoles.includes(user.role);

export const canAccessCustomer = (user, customerId) =>
  isAdmin(user) ||
  user.customers.some((id) => id.toString() === customerId.toString());

// Agents only see customers linked to them; an agent without linked customers sees nothing.
export const customerFilter = (user, requestedCustomer) => {
  if (requestedCustomer) {
    return canAccessCustomer(user, requestedCustomer)
      ? requestedCustomer
      : { $in: [] };
  }
  return isAdmin(user) ? undefined : { $in: user.customers };
};

export const scopedFilter = (user, field = "customer", requestedCustomer) => {
  const filter = { company: user.company._id };
  const scope = customerFilter(user, requestedCustomer);
  if (scope !== undefined) filter[field] = scope;
  return filter;
};
