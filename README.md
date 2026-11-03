# Kata Zen 网站（Plasmic + 购物车 + senangPay）

## 这个项目做什么
- 网站外观全部来自 Plasmic（项目 5cFUZauEmGYbxV1psY4mzZ）。在 Plasmic 改设计，网站会跟着更新。
- 购物车：点「加入购物袋」/「购买配套」，右边会弹出购物袋；可以加减数量、移除；换页也会记住。
- 结账：`/pay` 填资料 → 转去 senangPay 付款 → 回到 `/payment/return` 显示结果。
- 订单后台：`/admin/orders`（用 ADMIN_PASSWORD 登入，用户名随便填）可看到每笔订单的客户资料、地址、付款状态。

## 部署到 Netlify（免费）
1. 注册 GitHub，新建一个 **Private** 仓库，把这个文件夹的内容上传上去。
2. Netlify → Add new site → Import an existing project → 选 GitHub 仓库。Netlify 会自动认出是 Next.js，直接 Deploy。
3. Netlify → Site configuration → Environment variables，加入：

| 名称 | 填什么 |
|---|---|
| `NEXT_PUBLIC_PLASMIC_PROJECT_ID` | `5cFUZauEmGYbxV1psY4mzZ` |
| `NEXT_PUBLIC_PLASMIC_PROJECT_TOKEN` | Plasmic 右上角 **Code** 按钮里的 Public API token |
| `PLASMIC_PREVIEW` | `true`（Plasmic 一改网站就更新；网站稳定后可删掉，速度更快） |
| `SENANGPAY_MERCHANT_ID` | senangPay 后台的 Merchant ID |
| `SENANGPAY_SECRET_KEY` | senangPay 后台的 Secret Key（**只填在这里，不要放进代码或发给别人**） |
| `SENANGPAY_MODE` | 测试用 `sandbox`，正式收钱改成 `live` |
| `ADMIN_PASSWORD` | 自己定一个订单后台密码 |

4. 填好后 Deploys → Trigger deploy 重新部署一次。

## senangPay 后台设定
在 senangPay 后台的 Settings → Profile（Shopping Cart Integration）：
- **Return URL**：`https://你的网址/payment/return`
- **Callback URL**：`https://你的网址/api/senangpay/callback`
- 如果有 Hash Type 选项，选 **SHA256**（HMAC-SHA256）。

测试账户（sandbox）和正式账户的 Merchant ID / Secret Key 不一样，换正式时两个都要换，`SENANGPAY_MODE` 改成 `live`。

## 改价钱、产品
全部在 `lib/catalog.js`。价钱单位是「仙」：RM 89.00 → `8900`。运费也在这里。
结账时服务器只用这里的价钱计算，客户在浏览器改不了价。

## Plasmic 里的按钮怎么接上购物车
已经自动认得这些文字，不用另外设定：
- 页首「购物袋 (n)」→ 打开购物袋，数字自动更新
- 产品页「加入购物袋」→ 加入该页标题的产品（标题是「洗发露」就加洗发露）
- 配套页「购买配套」→ 加入完整护理配套
- Plasmic 里原本的 /checkout、/bundle-checkout 会自动转到真正的结账页 /pay

以后新加按钮，或改了按钮文字，可以在 Plasmic 选中按钮 → Settings → HTML attributes 加：
- `data-cart-add` = `shampoo` / `tonic` / `bundle`（加入购物袋）
- `data-cart-open`（打开购物袋）

## 本地测试
```
npm install
cp .env.example .env.local   # 填入资料
npm run dev                   # 打开 http://localhost:3000/demo 测试购物车
npm test                      # 用 senangPay 文档例子检查签名算法
```
