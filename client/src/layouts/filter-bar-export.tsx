import React from "react";
import { Printer, FileDown } from "lucide-react";
import { useLocation } from "react-router-dom";
import { NAV_LINKS } from "@/constants/navigation";
import { recordAuditEvent } from "@/services/adminApi";

export const FilterBarExport = React.memo(function FilterBarExport() {
  const { pathname } = useLocation();
  const isDashboard = pathname === "/";

  const handlePrint = () => {
    if (isDashboard) {
      window.print();
      return;
    }

    const table = document.querySelector("table");
    if (!table) {
      window.print(); // Fallback if no table found on a random page
      return;
    }
    
    const printWindow = window.open('', '', 'height=800,width=1200');
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>&#8203;</title>');
    printWindow.document.write('<style>');
    printWindow.document.write('@page { size: A4 landscape; margin: 10mm; }');
    printWindow.document.write('html, body { margin: 0; padding: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; color: #1e293b; -webkit-print-color-adjust: exact; print-color-adjust: exact; }');
    printWindow.document.write('h2 { margin: 0 0 12px 0; font-size: 16px; font-weight: 700; color: #1e293b; }');
    printWindow.document.write('table { width: 100%; border-collapse: collapse; font-size: 10px; table-layout: fixed; }');
    printWindow.document.write('thead { display: table-header-group; }');
    printWindow.document.write('tbody, tfoot { display: table-row-group; }');
    printWindow.document.write('tr { break-inside: avoid; page-break-inside: avoid; }');
    printWindow.document.write('th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: center; vertical-align: middle; word-wrap: break-word; overflow-wrap: break-word; }');
    printWindow.document.write('th { background-color: #f8fafc; font-weight: 700; color: #334155; }');
    printWindow.document.write('tr.data-table-total-row td { font-weight: 700; background-color: #f1f5f9; color: #1e293b; }');
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    
    // Find the current page title based on route
    let pageTitle = "Data Export";
    for (const link of NAV_LINKS) {
      if (link.href === pathname) {
        pageTitle = link.label;
        break;
      }
      if (link.children) {
        const child = link.children.find((c) => c.href === pathname);
        if (child) {
          pageTitle = child.label;
          break;
        }
      }
    }

    printWindow.document.write(`<h2 style="margin-bottom: 16px; font-size: 18px; font-weight: bold; color: #1e293b;">${pageTitle}</h2>`);
    printWindow.document.write(table.outerHTML);
    printWindow.document.write('</body></html>');
    
    printWindow.document.close();
    
    recordAuditEvent({
      action: "report.export.pdf",
      resourceType: "report",
      resourceId: pathname,
      outcome: "success",
      details: {
        pageTitle,
        path: pathname,
        type: "print_pdf",
      },
    });

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }, 750);
  };

  const handleExportCSV = () => {
    const table = document.querySelector("table");
    if (!table) {
      alert("No table found to export on this page.");
      return;
    }

    // Find the current page title based on route
    let pageTitle = "Data Export";
    for (const link of NAV_LINKS) {
      if (link.href === pathname) {
        pageTitle = link.label;
        break;
      }
      if (link.children) {
        const child = link.children.find((c) => c.href === pathname);
        if (child) {
          pageTitle = child.label;
          break;
        }
      }
    }

    recordAuditEvent({
      action: "report.export.csv",
      resourceType: "report",
      resourceId: pathname,
      outcome: "success",
      details: {
        pageTitle,
        path: pathname,
        type: "csv",
      },
    });

    const rows = Array.from(table.querySelectorAll("tr"));
    const csvContent = rows
      .map((row) => {
        const cells = Array.from(row.querySelectorAll("th, td"));
        return cells
          .map((cell) => {
            let text = cell.textContent || "";
            text = text.replace(/"/g, '""');
            return `"${text.trim()}"`;
          })
          .join(",");
      })
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${pageTitle.toLowerCase().replace(/[^a-z0-9]/g, "_")}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  if (isDashboard) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 ml-auto shrink-0">
      <button
        onClick={handlePrint}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-sm transition-colors border border-slate-300"
        title="Print Page"
      >
        <Printer className="size-4" />
        <span className="hidden sm:inline">Print</span>
      </button>
      <button
        onClick={handleExportCSV}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md font-medium text-sm transition-colors border border-indigo-200"
        title="Export to CSV"
      >
        <FileDown className="size-4" />
        <span className="hidden sm:inline">Export CSV</span>
      </button>
    </div>
  );
});
