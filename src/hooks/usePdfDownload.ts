import { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "sonner";

export const usePdfDownload = () => {
  const downloadRef = useRef<HTMLDivElement>(null);

  const downloadPdf = async (filename: string = "resume") => {
    if (!downloadRef.current) {
      toast.error("Unable to generate PDF. Please try again.");
      return;
    }

    try {
      toast.loading("Generating PDF...", { id: "pdf-loading" });

      const element = downloadRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        windowWidth: 1200, // Ensure ample width for rendering
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "in",
        format: "letter",
      });

      const imgWidth = 8.5; // Letter size width in inches
      const pageHeight = 11; // Letter size height in inches
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add subsequent pages if content overflows
      while (heightLeft > 0) {
        position = position - pageHeight; // Shift content up for next page
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${filename}.pdf`);
      toast.success("Resume downloaded successfully!", { id: "pdf-loading" });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. Please try again.", { id: "pdf-loading" });
    }
  };

  return { downloadRef, downloadPdf };
};
