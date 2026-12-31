import { hostedPreview } from "../modules/preview-mode.js";
import { previewConfig } from "./_lib/preview.js";
import { getPublishedConfig } from "./_lib/db.js";
import { createOrderQuote } from "./_lib/order-quote.js";

export default createOrderQuote(hostedPreview ? async()=>previewConfig() : getPublishedConfig,{preview:hostedPreview});
