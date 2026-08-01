-- CreateTable
CREATE TABLE "Device" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customerId" INTEGER NOT NULL,
    "deviceType" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "serialNumber" TEXT,
    "color" TEXT,
    "storage" TEXT,
    "purchaseDate" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Device_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Repair" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customerName" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "customerId" INTEGER,
    "deviceId" INTEGER,
    "deviceType" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "devicePassword" TEXT,
    "accessories" TEXT,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reportedProblem" TEXT NOT NULL,
    "estimatedCost" REAL,
    "laborHours" REAL NOT NULL DEFAULT 0,
    "hourlyRate" REAL NOT NULL DEFAULT 0,
    "taxRate" REAL NOT NULL DEFAULT 0,
    "technician" TEXT,
    "technicianNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Repair_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Repair_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Repair" ("accessories", "brand", "createdAt", "customerId", "customerName", "devicePassword", "deviceType", "estimatedCost", "hourlyRate", "id", "laborHours", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "taxRate", "technician", "technicianNotes", "updatedAt") SELECT "accessories", "brand", "createdAt", "customerId", "customerName", "devicePassword", "deviceType", "estimatedCost", "hourlyRate", "id", "laborHours", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "taxRate", "technician", "technicianNotes", "updatedAt" FROM "Repair";
DROP TABLE "Repair";
ALTER TABLE "new_Repair" RENAME TO "Repair";
CREATE INDEX "Repair_customerId_idx" ON "Repair"("customerId");
CREATE INDEX "Repair_status_idx" ON "Repair"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Device_customerId_idx" ON "Device"("customerId");
