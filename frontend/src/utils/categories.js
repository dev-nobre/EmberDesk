export const categoryLabel = (category) => {
  if (!category) return null;
  return category.parent?.name
    ? `${category.parent.name} › ${category.name}`
    : category.name;
};

// Flat list from the API, ordered as roots followed by their subcategories.
export const categoryOptions = (categories) =>
  categories
    .filter((category) => !category.parent)
    .flatMap((root) => [
      { value: root._id, label: root.name },
      ...categories
        .filter((category) => category.parent === root._id)
        .map((child) => ({ value: child._id, label: `— ${child.name}` })),
    ]);
