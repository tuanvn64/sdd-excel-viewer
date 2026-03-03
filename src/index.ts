
// Excel Viewer - Entry Point
// 3-Layer Architecture: Domain (business logic) -> Application (use cases) -> Infrastructure (technical)

import { UploadExcelUseCase, UploadExcelUseCaseInput } from "./UploadExcelUseCase";

// Main orchestration
export async function main() {
  console.log("Excel Viewer initialized");

  // Example: Process a mock Excel file
  const mockFileInput: UploadExcelUseCaseInput = {
    file: {
      name: "sample.xlsx",
      size: 1024 * 100, // 100KB
      buffer: Buffer.from([]), // Empty buffer for demo
    },
  };

  const useCase = new UploadExcelUseCase();
  const result = useCase.execute(mockFileInput);

  if ("success" in result && result.success) {
    console.log("Upload successful:");
    console.log(JSON.stringify(result.sheet.toJSON(), null, 2));
  } else {
    console.log("Upload failed:");
    console.log(JSON.stringify(result, null, 2));
  }
}

// Run main if this is the entry point
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
