
import * as XLSX from 'xlsx';
import { ExcelSheetData, WorkbookData } from '../types';

export const parseExcel = (data: ArrayBuffer): WorkbookData => {
  try {
    const workbook = XLSX.read(data, { 
      type: 'array',
      cellDates: true,
      cellText: false,
      cellNF: false,
      cellStyles: true, // Some formats require this for column metadata
      codepage: 65001 
    });
    
    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      throw new Error("Tệp không chứa dữ liệu hợp lệ.");
    }

    const workbookData: WorkbookData = [];

    // Identify visible sheets
    const visibleSheetNames = workbook.SheetNames.filter((name, idx) => {
      const sheetProps = workbook.Workbook?.Sheets?.[idx];
      // Hidden: 0 = visible, 1 = hidden, 2 = very hidden
      const isHidden = sheetProps && (sheetProps.Hidden === 1 || sheetProps.Hidden === 2);
      return !isHidden;
    });

    for (const sheetName of visibleSheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) continue;
      
      // Identify hidden columns
      const cols = worksheet['!cols'] || [];
      const hiddenColIndices = new Set<number>();
      
      cols.forEach((col, idx) => {
        // Check for hidden property or zero width
        if (col && (col.hidden || col.width === 0 || col.wpx === 0)) {
          hiddenColIndices.add(idx);
        }
      });

      // Identify hidden rows
      const rowMeta = worksheet['!rows'] || [];
      const hiddenRowIndices = new Set<number>();
      rowMeta.forEach((row, idx) => {
        if (row && (row.hidden || row.hpt === 0 || row.hpx === 0)) {
          hiddenRowIndices.add(idx);
        }
      });

      let jsonData = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: '', 
        raw: false,
        range: 0 // Start from A1 to ensure array index matches absolute column index
      }) as any[][];
      
      // Filter out hidden rows and columns from jsonData
      jsonData = jsonData
        .filter((_, idx) => !hiddenRowIndices.has(idx))
        .map(row => row.filter((_, idx) => !hiddenColIndices.has(idx)));

      if (jsonData.length === 0) {
        workbookData.push({ columns: [], rows: [], sheetName, notes: [] });
        continue;
      }
      
      // 1. Find the header row
      let headerIndex = -1;
      for (let i = 0; i < jsonData.length; i++) {
        const nonEmptyCells = jsonData[i].filter(cell => String(cell).trim() !== '').length;
        // A header usually has multiple columns
        if (nonEmptyCells > 1) {
          headerIndex = i;
          break;
        }
      }

      if (headerIndex === -1) {
        // No table found, treat everything as notes
        const allNotes = jsonData
          .map(row => row.join(' ').trim())
          .filter(text => text !== '');
        workbookData.push({ columns: [], rows: [], sheetName, notes: allNotes });
        continue;
      }

      // 2. Collect notes before the header
      const notes: string[] = [];
      for (let i = 0; i < headerIndex; i++) {
        const noteText = jsonData[i].join(' ').trim();
        if (noteText) notes.push(noteText);
      }

      const headers = jsonData[headerIndex].map((h, idx) => {
        const val = String(h).trim();
        return val || `Column_${idx + 1}`;
      });

      const tableRows: Record<string, any>[] = [];
      const remainingData = jsonData.slice(headerIndex + 1);
      
      // 3. Process rows after header
      let consecutiveEmptyRows = 0;
      let tableEnded = false;

      for (const row of remainingData) {
        const nonEmptyCells = row.filter(cell => String(cell).trim() !== '').length;
        const rowText = row.join(' ').trim();
        
        if (!rowText) {
          consecutiveEmptyRows++;
          // If we hit a large gap, assume the main table has ended
          if (consecutiveEmptyRows > 5) tableEnded = true;
          continue;
        }

        if (tableEnded) {
          // Ignore stray data after a large gap (often dropdown sources or scratchpad)
          continue;
        }

        consecutiveEmptyRows = 0;

        if (nonEmptyCells === 1 && headers.length > 2) {
          // Potential footer note
          notes.push(rowText);
        } else {
          const obj: any = {};
          headers.forEach((h, i) => {
            obj[h] = row[i] !== undefined ? row[i] : '';
          });
          tableRows.push(obj);
        }
      }

      // 4. Filter out columns that have no data in any row
      const finalHeaders = headers.filter(h => {
        return tableRows.some(row => {
          const val = row[h];
          return val !== undefined && val !== null && String(val).trim() !== '';
        });
      });
      
      workbookData.push({
        columns: finalHeaders,
        rows: tableRows,
        sheetName,
        notes: notes
      });
    }
    
    return workbookData;
  } catch (error) {
    console.error("Lỗi phân tích tệp:", error);
    throw new Error("Không thể xử lý tệp. Vui lòng đảm bảo tệp là định dạng Excel hoặc CSV hợp lệ.");
  }
};

/**
 * Renames the first sheet in the workbook to the specified name.
 * Returns the modified workbook as an ArrayBuffer.
 */
export const renameFirstSheetInBuffer = (data: ArrayBuffer, newSheetName: string): ArrayBuffer => {
  try {
    const workbook = XLSX.read(data, { type: 'array' });
    if (!workbook.SheetNames || workbook.SheetNames.length === 0) return data;

    const oldName = workbook.SheetNames[0];
    if (oldName === newSheetName) return data;

    // Rename sheet internally
    workbook.SheetNames[0] = newSheetName;
    workbook.Sheets[newSheetName] = workbook.Sheets[oldName];
    delete workbook.Sheets[oldName];

    // Write back to buffer
    const out = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    return out;
  } catch (e) {
    console.error("Rename sheet error:", e);
    return data;
  }
};
