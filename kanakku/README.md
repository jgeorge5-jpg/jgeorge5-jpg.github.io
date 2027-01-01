# Kanakku

A receipt app for one person at home. Kanakku (കണക്ക്) means accounts in Malayalam.

Take a picture of a receipt. The app reads the store, the day and the total, sorts it, and keeps the picture. It shows what is left of the week's budget and takes a card bill apart, so it is clear who spent what.

It is plain HTML, CSS and JavaScript with nothing to install or build.

- Receipts are read on the phone itself. Pictures and numbers are never sent anywhere.
- `app.js` draws the pages. `scan.js` turns a photo into text, `parse.js` and `stores.js` make sense of a receipt, `statement.js` reads the pages of a card bill, `bill.js` takes the bill apart, `elephant.js` is the elephant.
- `engine/` holds the reader: PP-OCRv6 tiny models from PaddleOCR (Apache 2.0), run by ONNX Runtime Web 1.18 (MIT). Their licences are in the same folder.
- `sw.js` keeps the app working without a signal.

Fonts: Baloo Chettan 2, Atkinson Hyperlegible Next and Martian Mono, all under the SIL Open Font License.
