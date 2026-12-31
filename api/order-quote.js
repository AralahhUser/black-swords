import { getPublishedConfig } from "./_lib/db.js";
import { createOrderQuote } from "./_lib/order-quote.js";

export default createOrderQuote(getPublishedConfig);
