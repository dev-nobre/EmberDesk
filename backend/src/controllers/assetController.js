import Asset from "../models/Asset.js";
import Customer from "../models/Customer.js";
import crypto from "crypto";
import { scopedFilter } from "../utils/scope.js";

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

    const clientToken = crypto.randomBytes(32).toString("hex");

    const asset = await Asset.create({
      name,
      type,
      status,
      serialNumber,
      customer,
      assignedTo,
      macAddress,
      specs: specs || {},
      clientToken,
      company: req.user.company._id,
    });

    await asset.populate("customer", "name");

    res.status(201).json(asset);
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

    if (!asset) {
      return res.status(404).json({ message: "Asset não encontrado" });
    }

    res.json(asset);
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const updateAsset = async (req, res) => {
  try {
    const { name, type, serialNumber, assignedTo, macAddress, specs, status } =
      req.body;

    const asset = await Asset.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });

    if (!asset) {
      return res.status(404).json({ message: "Asset não encontrado" });
    }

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

export const updateAssetByToken = async (req, res) => {
  try {
    const { clientToken } = req.params;
    const { specs, assignedTo, macAddress } = req.body;

    const asset = await Asset.findOne({ clientToken });

    if (!asset) {
      return res.status(404).json({ message: "Asset não encontrado" });
    }

    if (specs !== undefined) asset.specs = { ...asset.specs, ...specs };
    if (assignedTo !== undefined) asset.assignedTo = assignedTo;
    if (macAddress !== undefined) asset.macAddress = macAddress;

    await asset.save();

    res.json({ message: "Asset atualizado com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findOne({
      _id: req.params.id,
      company: req.user.company._id,
    });

    if (!asset) {
      return res.status(404).json({ message: "Asset não encontrado" });
    }

    await asset.deleteOne();

    res.json({ message: "Asset removido com sucesso" });
  } catch {
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
