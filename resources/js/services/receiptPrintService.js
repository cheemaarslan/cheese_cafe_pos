/*
 * Thermal receipt printing (80mm roll, 72mm printable width).
 *
 * vue3-print-nb clones the receipt into a hidden iframe and prints it. Right
 * before printing (the library's openCallback) this adds print-only rules to
 * that iframe: zero page margins and the receipt at the full page width with
 * equal side padding, so it starts at the very top and is centered across the
 * paper. (A fixed 72mm width left it on the left of the 80mm page.)
 *
 * No @page size is set on purpose. When the CSS page size differs from the
 * paper selected in the printer driver, Chrome centers the page on the paper,
 * which puts blank paper both above the logo and after the footer. Leaving the
 * size to the driver keeps the receipt at the top; the driver's roll / receipt
 * paper size (e.g. "80(72.1) x 3276 mm") then stops at the last printed line.
 *
 * Only the print iframe is touched: screen styles and other prints (reports)
 * are not affected. Any failure leaves printing exactly as it was before.
 */

// Side padding inside the paper. The driver page is the full 80mm roll while
// the printer only prints the middle 72mm (about 4mm lost on each side), so
// this keeps text off both edges and the receipt centered on the paper.
const SIDE_PADDING_MM = 5;

const fitReceiptPrintPage = (receiptId) => {
    try {
        const frames = document.querySelectorAll('iframe[id^="printArea_"]');
        const frame = frames[frames.length - 1];
        const doc = frame && frame.contentDocument;
        if (!doc || !doc.head || !doc.getElementById(receiptId)) {
            return;
        }

        const style = doc.createElement("style");
        style.setAttribute("type", "text/css");
        style.textContent =
            "@media print {" +
            "@page { margin: 0; }" +
            "html, body { width: 100%; margin: 0; padding: 0; height: auto; min-height: 0; }" +
            "#" + receiptId + " { width: 100%; max-width: none; margin: 0; page-break-after: avoid; break-after: avoid; }" +
            "#" + receiptId + " .modal-body { padding-left: " + SIDE_PADDING_MM + "mm; padding-right: " + SIDE_PADDING_MM + "mm; }" +
            "}";
        doc.head.appendChild(style);
    } catch (e) {
        // Never block printing because of sizing.
    }
};

export default fitReceiptPrintPage;
