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

      // Temporarily reveal to ensure rendering calculations are correct
      const originalPosition = element.style.position;
      const originalLeft = element.style.left;
      const originalTop = element.style.top;

      // We need to ensure it's visible for height calculations
      // But Index.tsx handles visibility via a hidden container
      // However, we need to modify margins for page breaks before capture

      // 1. Smart Page Break Logic
      const PAGE_HEIGHT_PX = 1056; // 11in * 96px/in approx
      const SCALE = 1; // Calculations done at 1x scale

      const contentElements = element.querySelectorAll(".resume-break-item");
      const modifiedElements: { el: HTMLElement; originalMarginTop: string }[] = [];

      let runningHeight = 0; // Cumulative height relative to the page start
      let pageNumber = 1;

      // Reset any previous modifications first
      contentElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.style.marginTop = "";
      });

      // Calculate and apply spacers
      // We need to account for the header height or any top content
      // Let's iterate through direct children or known break items

      // Better approach: Check top offset of each item relative to container
      const containerTop = element.getBoundingClientRect().top;

      contentElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        const rect = htmlEl.getBoundingClientRect();
        const elementTopRef = rect.top - containerTop;
        const elementHeight = rect.height;

        // Check if this element crosses a page boundary
        // Current page boundary is pageNumber * PAGE_HEIGHT_PX
        const currentBottom = elementTopRef + elementHeight;
        const pageBoundary = pageNumber * PAGE_HEIGHT_PX;

        if (currentBottom > pageBoundary) {
          // It crosses the line.
          // Push it to the next page by adding margin-top
          const spacer = pageBoundary - elementTopRef + 20; // 20px buffer
          const originalMargin = htmlEl.style.marginTop;

          htmlEl.style.marginTop = `${spacer}px`;
          modifiedElements.push({ el: htmlEl, originalMarginTop: originalMargin });

          pageNumber++;
        }
      });

      // 2. Capture Content
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false, // console.log
        backgroundColor: "#ffffff",
        windowWidth: 1200,
      });

      // 3. Cleanup: Restore margins
      modifiedElements.forEach(({ el, originalMarginTop }) => {
        el.style.marginTop = originalMarginTop;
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
