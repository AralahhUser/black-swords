import { hostedPreview } from "../../modules/preview-mode.js";
import { previewDisabled } from "../_lib/preview.js";
import { getStoreConfig, publishConfig, saveDraft } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { createAdminConfig } from "../_lib/admin-config.js";

export default hostedPreview ? previewDisabled : createAdminConfig({requireAdmin,getStoreConfig,publishConfig,saveDraft});
