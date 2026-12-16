import Asset from "../models/Asset.js";
import Customer from "../models/Customer.js";
import { scopedFilter } from "../utils/scope.js";
import { generateClientToken, hashClientToken } from "../utils/clientToken.js";

const assetNotFound = (res) =>
  res.status(404).json({ message: "Ativo não encontrado" });

const findCompanyAsset = (req) =>
  Asset.findOne({ _id: req.params.id, company: req.user.company._id });

export const createAsset = async (req, res) => {
  try {
    const {
      name,
      type,
      status,
      serialNumber,
      customer,
      assignedTo,
      macAddress,
      specs,
    } = req.body;

    const customerExists = await Customer.exists({
      _id: customer,
      company: req.user.company._id,
    });
    if (!customerExists) {
      return res.status(404).json({ message: "Cliente não encontrado" });
    }

    const { token, hash } = generateClientToken();

    const asset = await Asset.create({
      name,
      type,
      status,
      serialNumber,
      customer,
      assignedTo,
      macAddress,
      specs: specs || {},
      clientTokenHash: hash,
      clientTokenGeneratedAt: new Date(),
      company: req.user.company._id,
    });

    await asset.populate("customer", "name");

    const publicAsset = asset.toObject();
    delete publicAsset.clientTokenHash;
    res.status(201).json({ ...publicAsset, clientToken: token });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const listAssets = async (req, res) => {
  try {
    const { customer, type, status } = req.query;

    const filter = scopedFilter(req.user, "customer", customer);
    if (type) filter.type = type;
    if (status) filter.status = status;

    const assets = await Asset.find(filter)
      .populate("customer", "name")
      .sort({ createdAt: -1 });

    res.json(assets);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const getAsset = async (req, res) => {
  try {
    const asset = await Asset.findOne({
      _id: req.params.id,
      ...scopedFilter(req.user),
    }).populate("customer", "name email");

    if (!asset) return assetNotFound(res);

    res.json(asset);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateAsset = async (req, res) => {
  try {
    const { name, type, serialNumber, assignedTo, macAddress, specs, status } =
      req.body;

    const asset = await findCompanyAsset(req);
    if (!asset) return assetNotFound(res);

    if (name !== undefined) asset.name = name;
    if (type !== undefined) asset.type = type;
    if (serialNumber !== undefined) asset.serialNumber = serialNumber;
    if (assignedTo !== undefined) asset.assignedTo = assignedTo;
    if (macAddress !== undefined) asset.macAddress = macAddress;
    if (specs !== undefined) asset.specs = specs;
    if (status !== undefined) asset.status = status;

    await asset.save();
    await asset.populate("customer", "name");

    res.json(asset);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const regenerateClientToken = async (req, res) => {
  try {
    const asset = await findCompanyAsset(req);
    if (!asset) return assetNotFound(res);

    const { token, hash } = generateClientToken();
    asset.clientTokenHash = hash;
    asset.clientTokenGeneratedAt = new Date();
    await asset.save();

    res.json({
      clientToken: token,
      clientTokenGeneratedAt: asset.clientTokenGeneratedAt,
    });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateAssetByToken = async (req, res) => {
  try {
    const { specs, macAddress } = req.body;

    const asset = await Asset.findOne({
      clientTokenHash: hashClientToken(req.params.clientToken),
    });
    if (!asset) return assetNotFound(res);

    if (specs !== undefined) asset.specs = { ...asset.specs, ...specs };
    if (macAddress !== undefined) asset.macAddress = macAddress;

    await asset.save();

    res.json({ message: "Ativo atualizado com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const deleteAsset = async (req, res) => {
  try {
    const asset = await findCompanyAsset(req);
    if (!asset) return assetNotFound(res);

    await asset.deleteOne();

    res.json({ message: "Ativo removido com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
