import Company from "../models/Company.js";

const publicCompany = (company) => ({
  _id: company._id,
  name: company.name,
  slug: company.slug,
  timezone: company.timezone,
});

export const getCompany = (req, res) => {
  res.json(publicCompany(req.user.company));
};

// The slug stays fixed so existing references keep working after a rename.
export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company._id);
    const { name, timezone } = req.body;

    if (name !== undefined) company.name = name;
    if (timezone !== undefined) company.timezone = timezone;
    await company.save();

    res.json(publicCompany(company));
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
