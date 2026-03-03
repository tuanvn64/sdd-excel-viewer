/**
 * Sample Client Code for Excel Upload API
 * 
 * Shows how to upload an Excel file to the backend server
 * Run with: node sample-client.js (after npm install)
 */

import fs from "fs";
import path from "path";

/**
 * Upload Excel file to server
 */
async function uploadExcelFile(filePath: string) {
  try {
    // Read file from disk
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return;
    }

    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    const fileSize = fileBuffer.length;

    console.log(`Uploading ${fileName} (${fileSize} bytes)...`);

    // Prepare request
    const response = await fetch("http://localhost:3000/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        file: {
          name: fileName,
          size: fileSize,
          buffer: Array.from(fileBuffer), // Convert Buffer to array
        },
      }),
    });

    const data = await response.json();

    if (response.ok && "success" in data && data.success) {
      console.log("\n✅ Upload successful!\n");
      console.log("Parsed Data:");
      console.log(JSON.stringify(data.data, null, 2));

      // Display summary
      const { sheetName, tables, notes } = data.data;
      console.log(`\nSummary:`);
      console.log(`  Sheet: ${sheetName}`);
      console.log(`  Tables: ${tables.length}`);
      console.log(`  Notes: ${notes.length}`);

      tables.forEach((table: any, idx: number) => {
        console.log(`  Table ${idx + 1}: ${table.name} (${table.rows.length} rows)`);
      });
    } else {
      console.log("\n❌ Upload failed!\n");
      console.log("Error Response:");
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

/**
 * Test health check endpoint
 */
async function healthCheck() {
  try {
    const response = await fetch("http://localhost:3000/health");
    const data = await response.json();

    console.log("✅ Server Health Check:");
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("❌ Health check failed:", error);
  }
}

// Run examples
async function main() {
  console.log("Excel Viewer Client - API Test Examples\n");
  console.log("=====================================\n");

  // Test health check
  console.log("1. Testing /health endpoint...\n");
  await healthCheck();

  console.log("\n=====================================\n");
  console.log("2. Testing /api/upload endpoint...\n");
  console.log("Usage: uploadExcelFile('./path/to/file.xlsx')\n");
  console.log("Note: Server must be running on http://localhost:3000\n");
  console.log('Example: await uploadExcelFile("./test.xlsx");');
}

main().catch(console.error);

// Export for use in other files
export { uploadExcelFile, healthCheck };
