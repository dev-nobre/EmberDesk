import Category from "../models/Category.js";
import { isAdmin } from "../utils/scope.js";
import { refreshTicketSearch } from "../utils/ticketSearch.js";

const categoryNotFound = (res) =>
  res.status(404).json({ message: "Categoria não encontrada" });

const duplicateName = (res) =>
  res
    .status(409)
    .json({ message: "Já existe uma categoria com esse nome neste nível" });

const isDuplicateKey = (error) => error?.code === 11000;

export const listCategories = async (req, res) => {
  try {
    const filter = { company: req.user.company._id };
    const showInactive =
      req.query.includeInactive === "true" && isAdmin(req.user);
    if (!showInactive) filter.active = true;

    const categories = await Category.find(filter)
      .collation({ locale: "pt", strength: 2 })
      .sort({ name: 1 });

    res.json(categories);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, parent, defaultPriority, color } = req.body;
    const company = req.user.company._id;

    let parentCategory = null;
    if (parent) {
      parentCategory = await Category.findOne({ _id: parent, company });
      if (!parentCategory) return categoryNotFound(res);

      // Only two levels: a subcategory cannot have children of its own.
      if (parentCategory.parent) {
        return res
          .status(400)
          .json({ message: "Subcategorias não podem ter subcategorias" });
      }
    }

    const category = await Category.create({
      company,
      parent: parentCategory?._id ?? null,
      name,
      defaultPriority,
      color: color ?? parentCategory?.color,
    });

    res.status(201).json(category);
  } catch (error) {
    if (isDuplicateKey(error)) return duplicateName(res);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });
    if (!category) return categoryNotFound(res);

    const { name, defaultPriority, color, active } = req.body;
    if (name !== undefined) category.name = name;
    if (defaultPriority !== undefined)
      category.defaultPriority = defaultPriority;
    if (color !== undefined) category.color = color;
    if (active !== undefined) category.active = active;

    await category.save();
    if (name !== undefined) {
      const children = await Category.find({ parent: category._id }, "_id");
      await refreshTicketSearch({
        category: {
          $in: [category._id, ...children.map((child) => child._id)],
        },
      });
    }

    res.json(category);
  } catch (error) {
    if (isDuplicateKey(error)) return duplicateName(res);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
