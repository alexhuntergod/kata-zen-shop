// senangPay 后台通知（Callback URL）。就算客户付款后关掉浏览器，这里也会收到结果。
import { getConfig, verifyResponse, readableMsg } from "../../../lib/senangpay";
import { updateOrder, statusFromId } from "../../../lib/orders";

export default async function handler(req, res) {
  const cfg = getConfig();
  const p = { ...(req.query || {}), ...(typeof req.body === "object" ? req.body : {}) };
  const params = { status_id: p.status_id, order_id: p.order_id, transaction_id: p.transaction_id, msg: p.msg, hash: p.hash };
  if (!cfg.ready || !verifyResponse(cfg.secretKey, params)) {
    console.warn("[callback] 签名不符", JSON.stringify(params));
    return res.status(400).send("Invalid hash");
  }
  await updateOrder(String(params.order_id), {
    status: statusFromId(params.status_id), transactionId: String(params.transaction_id || ""),
    message: readableMsg(params.msg), via: "callback",
  });
  res.setHeader("Content-Type", "text/plain");
  return res.status(200).send("OK");
}
