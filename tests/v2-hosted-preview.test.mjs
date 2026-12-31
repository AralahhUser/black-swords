import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";

process.env.BLACK_SWORDS_PREVIEW_FIXTURES = "1";
const [{default:publicConfig},{default:quote},{default:adminAuth},{default:adminConfig},{getSql}] =
  await Promise.all([
    import("../api/public-config.js"),
    import("../api/order-quote.js"),
    import("../api/admin/auth.js"),
    import("../api/admin/config.js"),
    import("../api/_lib/db.js"),
  ]);

async function request(handler,method,body) {
  const req = Object.assign(Readable.from(body ? [JSON.stringify(body)] : []),{method});
  let response;
  const res = {setHeader(){},end(text){response = JSON.parse(text);}};
  await handler(req,res);
  return [res.statusCode,response];
}

test("Hosted V2 preview uses fixtures and has no database access",async()=>{
  assert.throws(getSql,{code:"DATABASE_NOT_CONFIGURED"});
  const [code,config] = await request(publicConfig,"GET");
  assert.equal(code,200);
  assert.equal(config.preview,true);
  assert.equal(config.whatsappNumber,"00000000000");
  const [status,result] = await request(quote,"POST",{lines:[{variantId:"spider-og:F",quantity:1}]});
  assert.equal(status,200);
  assert.equal(result.merchandiseTotalCents,12900);
  assert.equal(result.contact,config.whatsappNumber);
});

test("Hosted preview refuses admin and publication before reading any real config",async()=>{
  for (const endpoint of [adminAuth,adminConfig]) {
    assert.equal((await request(endpoint,"GET"))[0],403);
    assert.equal((await request(endpoint,"POST",{mode:"publish",config:{}}))[0],403);
  }
});
