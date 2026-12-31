import { getStoreConfig, publishConfig, saveDraft } from "../_lib/db.js";
import { requireAdmin } from "../_lib/auth.js";
import { createAdminConfig } from "../_lib/admin-config.js";

export default createAdminConfig({requireAdmin,getStoreConfig,publishConfig,saveDraft});
