import User from "../models/User.js";
import { canAccessCustomer } from "./scope.js";

// An agent can only be responsible for work of customers linked to them.
export const isEligibleForCustomer = async (company, userId, customerId) => {
  const user = await User.findOne({ _id: userId, company, active: true });
  return Boolean(user) && canAccessCustomer(user, customerId);
};
