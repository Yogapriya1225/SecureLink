
const PDFDocument = require("pdfkit");

const generatePDF = (content, res) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            margin: 50,
            size: "A4"
        });

        doc.on("error", reject);
        res.on("error", reject);
        res.on("finish", resolve);

        doc.pipe(res);

        doc
            .fontSize(22)
            .text("SecureLink Security Report", {
                align: "center"
            });

        doc.moveDown();

        doc
            .fontSize(16)
            .text(content.report_title || "URL Security Analysis");

        doc.moveDown();

        doc.fontSize(11);

        doc.text(`Generated For: ${content.generated_for || "User"}`);
        doc.text(`Generated At: ${content.generated_at || "N/A"}`);

        doc.moveDown();

        doc.fontSize(14).text("URL Information");
        doc.moveDown(0.5);

        doc.fontSize(11);
        doc.text(`Original URL: ${content.original_url || "N/A"}`);

        doc.moveDown();

        doc.fontSize(14).text("Threat Analysis");
        doc.moveDown(0.5);

        doc.fontSize(11);
        doc.text(`Threat Level: ${content.threat_level || "N/A"}`);
        doc.text(`Threat Score: ${content.threat_score ?? "N/A"} / 100`);
        doc.text(`Detection Method: ${content.detection_method || "N/A"}`);

        doc.moveDown();

        doc.fontSize(14).text("Detected Indicators");
        doc.moveDown(0.5);

        doc.fontSize(11);

        const indicators = content.detected_indicators || [];

        if (indicators.length === 0) {
            doc.text("No suspicious indicators detected.");
        } else {
            indicators.forEach((indicator) => {
                doc.text(`- ${indicator}`);
            });
        }

        doc.moveDown();

        doc.fontSize(14).text("Analysis Summary");
        doc.moveDown(0.5);

        doc.fontSize(11).text(
            content.analysis_summary || "No summary available.",
            { align: "left" }
        );

        doc.moveDown(2);

        doc
            .fontSize(9)
            .text(
                "This report is generated using SecureLink's automated checks. It is not a guarantee that a website is safe or malicious.",
                { align: "center" }
            );

        doc.end();
    });
};

module.exports = generatePDF;
