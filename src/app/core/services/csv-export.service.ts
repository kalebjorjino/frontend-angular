import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CsvExportService {

  exportToCsv<T>(data: T[], filename: string, headers: string[], rowMapper: (item: T) => (string | number | null | undefined)[]): void {
    if (!data || data.length === 0) {
      return;
    }

    const csvContent = this.generateCsvContent(data, headers, rowMapper);
    this.downloadFile(csvContent, filename);
  }

  private generateCsvContent<T>(data: T[], headers: string[], rowMapper: (item: T) => (string | number | null | undefined)[]): string {
    const headerRow = headers.join(',');
    
    const bodyRows = data.map(item => {
      const rowData = rowMapper(item);
      return rowData.map(cell => this.escapeCell(cell)).join(',');
    });

    return '\uFEFF' + [headerRow, ...bodyRows].join('\n');
  }

  private escapeCell(cell: string | number | null | undefined): string {
    if (cell === null || cell === undefined) {
      return '';
    }
    
    const cellStr = String(cell);
    // Si contiene comas, comillas o saltos de línea, envolver en comillas y escapar comillas internas
    if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
      return `"${cellStr.replace(/"/g, '""')}"`;
    }
    
    return cellStr;
  }

  private downloadFile(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
