import express from "express";
import {
  createAsset,
  listAssets,
  getAsset,
  updateAsset,
  updateAssetByToken,
  deleteAsset,
} from "../controllers/assetController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";

const router = express.Router();

router.patch("/token/:clientToken", updateAssetByToken);

router.use(protect);

router.get("/", listAssets);
router.get("/:id", getAsset);
router.post("/", restrictTo("super_admin", "admin"), createAsset);
router.patch("/:id", restrictTo("super_admin", "admin"), updateAsset);
router.delete("/:id", restrictTo("super_admin", "admin"), deleteAsset);

export default router;
