-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Repair" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customerName" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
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
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Repair" ("accessories", "brand", "createdAt", "customerName", "devicePassword", "deviceType", "estimatedCost", "id", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "technician", "technicianNotes", "updatedAt") SELECT "accessories", "brand", "createdAt", "customerName", "devicePassword", "deviceType", "estimatedCost", "id", "model", "phoneNumber", "priority", "reportedProblem", "serialNumber", "status", "technician", "technicianNotes", "updatedAt" FROM "Repair";
DROP TABLE "Repair";
ALTER TABLE "new_Repair" RENAME TO "Repair";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
