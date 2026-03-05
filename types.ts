
export type SqlDialect = 'MySQL' | 'MSSQL' | 'Oracle' | 'PostgreSQL';

export interface ColumnInfo {
  name: string;
  type: string;
  comment?: string;
  defaultValue?: string;
  maxLength?: number;
}

export interface TableInfo {
  tableName: string;
  columns: ColumnInfo[];
  primaryKeys: string[];
}

export interface GeneratedData {
  rows: Record<string, any>[];
  sqlInsert: string;
  sqlDelete: string;
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  owners?: { displayName: string; emailAddress: string; photoLink: string }[];
  modifiedTime?: string;
  webViewLink?: string;
  parents?: string[];
}

export interface ExcelSheetData {
  columns: string[];
  rows: Record<string, any>[];
  sheetName: string;
  notes?: string[];
}

export type WorkbookData = ExcelSheetData[];

export interface FilterRule {
  id: string;
  column: string;
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'isEmpty' | 'isNotEmpty' | 'greaterThan' | 'lessThan';
  value: string;
}
