import Ticket from "../models/Ticket.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import { normalizeText, escapeRegex, searchTerms } from "./search.js";

const categoryPath = async (categoryId) => {
  if (!categoryId) return [];
  const category = await Category.findById(categoryId).populate(
    "parent",
    "name",
  );
  if (!category) return [];
  return [category.parent?.name, category.name].filter(Boolean);
};

// Search runs over a normalized copy of the related names, so it ignores accents and case
// without loading other collections on every query. It is refreshed when those names change.
export const buildSearchText = async (ticket) => {
  const [customer, requester, categories] = await Promise.all([
    Customer.findById(ticket.customer, "name"),
    User.findById(ticket.createdBy, "name"),
    categoryPath(ticket.category),
  ]);

  return normalizeText(
    [
      ticket.title,
      ticket.description,
      customer?.name,
      requester?.name,
      ...categories,
    ]
      .filter(Boolean)
      .join(" "),
  );
};

export const refreshTicketSearch = async (filter) => {
  const tickets = await Ticket.find(filter).select("+searchText");
  for (const ticket of tickets) {
    ticket.searchText = await buildSearchText(ticket);
    await ticket.save();
  }
};

export const searchFilter = (query) => {
  const terms = searchTerms(query);
  if (terms.length === 0) return {};

  return {
    $and: terms.map((term) => {
      const conditions = [{ searchText: { $regex: escapeRegex(term) } }];
      const number = term.replace(/^#/, "");
      if (/^\d{1,9}$/.test(number)) conditions.push({ number: Number(number) });
      return { $or: conditions };
    }),
  };
};
