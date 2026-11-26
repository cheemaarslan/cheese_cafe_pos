/*
 * Thermal receipt printing (80mm roll, 72mm printable width).
 *
 * vue3-print-nb clones the receipt into a hidden iframe and prints it. Without
 * a page size Chrome uses the selected paper (e.g. 72 x 210mm), so the printer
 * feeds blank paper after the footer. Right before printing (the library's
 * openCallback, which runs after the iframe and its logo image have loaded),
 * this measures the receipt at the paper width and sets the page to exactly
 * that height.
 *
 * Only the print iframe is touched: screen styles and other prints (reports)
 * are not affected. Any failure leaves printing exactly as it was before.
 */

const PAPER_WIDTH_MM = 72;
const PX_PER_MM = 96 / 25.4;
// Small safety margin so a late font swap can never push the last line onto a
// second page (a second page would waste more paper than these few mm).
const BOTTOM_BUFFER_MM = 4;

const fitReceiptPrintPage = (receiptId) => {
    try {
        const frames = document.querySelectorAll('iframe[id^="printArea_"]');
        const frame = frames[frames.length - 1];
        const doc = frame && frame.contentDocument;
        if (!doc || !doc.head) {
            return;
        }

        const receipt = doc.getElementById(receiptId);
        if (!receipt) {
            return;
        }

        // The print iframe is created 0px wide; give it the paper width so the
        // receipt wraps exactly as it will on paper before we measure it.
        frame.style.width = PAPER_WIDTH_MM + "mm";

        // Only the receipt body prints (header buttons etc. are .hidden-print).
        const body = receipt.querySelector(".modal-body") || receipt;
        const heightPx = body.getBoundingClientRect().height;
        if (!heightPx) {
            return;
        }
        const heightMm = Math.ceil(heightPx / PX_PER_MM + BOTTOM_BUFFER_MM);

        const style = doc.createElement("style");
        style.setAttribute("type", "text/css");
        style.textContent =
            "@media print {" +
            "@page { size: " + PAPER_WIDTH_MM + "mm " + heightMm + "mm; margin: 0; }" +
            "html, body { width: " + PAPER_WIDTH_MM + "mm; margin: 0; padding: 0; height: auto; min-height: 0; }" +
            "#" + receiptId + " { width: " + PAPER_WIDTH_MM + "mm; max-width: " + PAPER_WIDTH_MM + "mm; margin: 0; page-break-after: avoid; page-break-inside: avoid; break-after: avoid; break-inside: avoid; }" +
            "}";
        doc.head.appendChild(style);
    } catch (e) {
        // Never block printing because of sizing.
    }
};

export default fitReceiptPrintPage;
