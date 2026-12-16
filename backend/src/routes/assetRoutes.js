import express from "express";
import {
  createAsset,
  listAssets,
  getAsset,
  updateAsset,
  updateAssetByToken,
  regenerateClientToken,
  deleteAsset,
} from "../controllers/assetController.js";
import { protect, restrictTo } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { clientTokenLimiter } from "../middleware/rateLimits.js";
import {
  createAssetSchema,
  updateAssetSchema,
  assetIdSchema,
  listAssetsSchema,
  updateByTokenSchema,
} from "../validation/assetSchemas.js";

// Public route used by the desktop client: it authenticates by token, not by session cookie.
export const assetTokenRoutes = express.Router();

assetTokenRoutes.patch(
  "/:clientToken",
  clientTokenLimiter,
  validate(updateByTokenSchema),
  updateAssetByToken,
);

const router = express.Router();
const adminOnly = restrictTo("super_admin", "admin");

router.use(protect);

router.get("/", validate(listAssetsSchema), listAssets);
router.get("/:id", validate(assetIdSchema), getAsset);
router.post("/", adminOnly, validate(createAssetSchema), createAsset);
router.patch("/:id", adminOnly, validate(updateAssetSchema), updateAsset);
router.post(
  "/:id/token",
  adminOnly,
  validate(assetIdSchema),
  regenerateClientToken,
);
router.delete("/:id", adminOnly, validate(assetIdSchema), deleteAsset);

export default router;
