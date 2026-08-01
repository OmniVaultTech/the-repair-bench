-- CreateTable
CREATE TABLE "Customer" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zipCode" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Repair" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customerName" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "customerId" INTEGER,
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
    CONSTRAINT "Repair_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Repair" ("accessories", "brand", "createdAt", "customerName", "devicePassword", "deviceType", "estimatedCost", "hourlyRate", "id", "laborHours", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "taxRate", "technician", "technicianNotes", "updatedAt") SELECT "accessories", "brand", "createdAt", "customerName", "devicePassword", "deviceType", "estimatedCost", "hourlyRate", "id", "laborHours", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "taxRate", "technician", "technicianNotes", "updatedAt" FROM "Repair";
DROP TABLE "Repair";
ALTER TABLE "new_Repair" RENAME TO "Repair";
CREATE INDEX "Repair_customerId_idx" ON "Repair"("customerId");
CREATE INDEX "Repair_status_idx" ON "Repair"("status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Customer_phone_idx" ON "Customer"("phone");

-- CreateIndex
CREATE INDEX "Customer_lastName_firstName_idx" ON "Customer"("lastName", "firstName");

-- CreateIndex
CREATE INDEX "RepairPart_status_idx" ON "RepairPart"("status");
