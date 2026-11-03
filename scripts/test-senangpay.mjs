// 用 senangPay 官方文档的例子验证签名算法
import crypto from "crypto";
const h = (k, s) => crypto.createHmac("sha256", k).update(s).digest("hex");
const req = h("53-784", "53-784Shopping_cart_id_3024.5056");
const res = h("53-784", "53-78415614363538840Payment_was_successful");
const ok1 = req === "74422328b44d30bf150fffbae89bbb42b885f9ac0960e2a3ddccc0cf9aa48e39";
const ok2 = res === "4ca7837c6c4ddb5f6ba573ea701235b2d04bc6400d32787539e07aaf319eb70f";
console.log("请求签名", ok1 ? "✓" : "✗ " + req);
console.log("回传签名", ok2 ? "✓" : "✗ " + res);
process.exit(ok1 && ok2 ? 0 : 1);
