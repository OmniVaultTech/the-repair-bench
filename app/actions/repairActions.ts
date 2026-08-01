"use server";

// ==========================================
// Repair Server Actions
// Runs securely on the server and communicates
// with the SQLite database through Prisma.
// ==========================================

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/app/lib/prisma";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

// ==========================================
// Form Helpers
// ==========================================

// Converts a FormData value into a required string.
function getRequiredString(
  formData: FormData,
  fieldName: string,
): string {
  const value = formData.get(fieldName);

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${fieldName} is required.`);
  }

  return value.trim();
}

// Converts an empty form value into null.
function getOptionalString(
  formData: FormData,
  fieldName: string,
): string | null {
  const value = formData.get(fieldName);

  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  return value.trim();
}

// Converts a required form field into a positive integer ID.
function getRequiredId(
  formData: FormData,
  fieldName: string,
): number {
  const value = formData.get(fieldName);

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${fieldName} is required.`);
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`${fieldName} must be a valid ID.`);
  }

  return id;
}

// Converts an optional money field into a number or null.
function getOptionalMoney(
  formData: FormData,
  fieldName: string,
): number | null {
  const value = formData.get(fieldName);

  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const amount = Number(value);

  if (Number.isNaN(amount)) {
    throw new Error(`${fieldName} must be a valid number.`);
  }

  if (amount < 0) {
    throw new Error(`${fieldName} cannot be negative.`);
  }

  return amount;
}

// ==========================================
// Create Repair Ticket
// Creates a repair linked to an existing
// customer and an existing device.
// ==========================================

export async function createRepair(formData: FormData) {
  // Read the selected records from the form.
  const customerId = getRequiredId(formData, "customerId");
  const deviceId = getRequiredId(formData, "deviceId");

  // Read repair information.
  const devicePassword = getOptionalString(
    formData,
    "devicePassword",
  );

  const accessories = getOptionalString(
    formData,
    "accessories",
  );

  const priority = getRequiredString(
    formData,
    "priority",
  );

  const status = getRequiredString(
    formData,
    "status",
  );

  const reportedProblem = getRequiredString(
    formData,
    "reportedProblem",
  );

  const estimatedCost = getOptionalMoney(
    formData,
    "estimatedCost",
  );

  const technician = getOptionalString(
    formData,
    "technician",
  );

  const technicianNotes = getOptionalString(
    formData,
    "technicianNotes",
  );

  // Load the selected customer.
  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
  });

  if (!customer) {
    throw new Error("The selected customer was not found.");
  }

  // Load the selected device and its owner.
  const device = await prisma.device.findUnique({
    where: {
      id: deviceId,
    },
    include: {
      customer: true,
    },
  });

  if (!device) {
    throw new Error("The selected device was not found.");
  }

  // Prevent selecting a device that belongs to
  // a different customer.
  if (device.customerId !== customerId) {
    throw new Error(
      "The selected device does not belong to the selected customer.",
    );
  }

  // Build the legacy customer name.
  // These older fields remain populated so your
  // existing repair pages continue to work.
  const customerName =
    `${customer.firstName} ${customer.lastName}`.trim();

  // Create the repair and its first history entry
  // in one database transaction.
  const repair = await prisma.$transaction(
    async (transaction) => {
      const newRepair = await transaction.repair.create({
        data: {
          // New database relationships.
          customerId,
          deviceId,

          // Temporary legacy customer fields.
          customerName,
          phoneNumber: customer.phone,

          // Temporary legacy device fields.
          deviceType: device.deviceType,
          brand: device.brand,
          model: device.model,
          serialNumber:
            device.serialNumber || "Not provided",

          // Repair information.
          devicePassword,
          accessories,
          priority,
          status,
          reportedProblem,

          // Technician and pricing information.
          estimatedCost,
          technician,
          technicianNotes,
        },
      });

      await transaction.repairHistory.create({
        data: {
          repairId: newRepair.id,
          event: "Repair Created",
          details:
            `${customerName} — ${device.brand} ${device.model} checked into the shop.`,
        },
      });

      return newRepair;
    },
  );

  // Refresh every page affected by the new repair.
  revalidatePath("/repairs");
  revalidatePath(`/customers/${customerId}`);
  revalidatePath(`/devices/${deviceId}`);

  // Open the new repair details page.
  redirect(`/repairs/${repair.id}`);
}

// ==========================================
// Update Repair Ticket
// Saves repair changes and creates history
// entries for anything that changed.
// ==========================================

export async function updateRepair(
  repairId: number,
  formData: FormData,
) {
  const currentRepair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
  });

  if (!currentRepair) {
    throw new Error("Repair ticket not found.");
  }

  const estimatedCost = getOptionalMoney(
    formData,
    "estimatedCost",
  );

  const priority = getRequiredString(
    formData,
    "priority",
  );

  const status = getRequiredString(
    formData,
    "status",
  );

  const technician = getOptionalString(
    formData,
    "technician",
  );

  const technicianNotes = getOptionalString(
    formData,
    "technicianNotes",
  );

  await prisma.repair.update({
    where: {
      id: repairId,
    },
    data: {
      priority,
      status,
      estimatedCost,
      technician,
      technicianNotes,
    },
  });

  const historyEntries: {
    repairId: number;
    event: string;
    details: string | null;
  }[] = [];

  if (currentRepair.status !== status) {
    historyEntries.push({
      repairId,
      event: "Status Changed",
      details:
        `${currentRepair.status.replaceAll("-", " ")} → ` +
        `${status.replaceAll("-", " ")}`,
    });
  }

  if (currentRepair.priority !== priority) {
    historyEntries.push({
      repairId,
      event: "Priority Changed",
      details: `${currentRepair.priority} → ${priority}`,
    });
  }

  if (currentRepair.technician !== technician) {
    historyEntries.push({
      repairId,
      event: "Technician Changed",
      details:
        `${currentRepair.technician ?? "Unassigned"} → ` +
        `${technician ?? "Unassigned"}`,
    });
  }

  if (currentRepair.estimatedCost !== estimatedCost) {
    const oldCost =
      currentRepair.estimatedCost === null
        ? "Not entered"
        : currentRepair.estimatedCost.toLocaleString(
            "en-US",
            {
              style: "currency",
              currency: "USD",
            },
          );

    const newCost =
      estimatedCost === null
        ? "Not entered"
        : estimatedCost.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          });

    historyEntries.push({
      repairId,
      event: "Estimated Cost Changed",
      details: `${oldCost} → ${newCost}`,
    });
  }

  if (currentRepair.technicianNotes !== technicianNotes) {
    historyEntries.push({
      repairId,
      event: "Technician Notes Updated",
      details: technicianNotes
        ? "Technician notes were updated."
        : "Technician notes were cleared.",
    });
  }

  if (historyEntries.length > 0) {
    await prisma.repairHistory.createMany({
      data: historyEntries,
    });
  }

  revalidatePath("/repairs");
  revalidatePath(`/repairs/${repairId}`);

  redirect(`/repairs/${repairId}`);
}

// ==========================================
// Upload Repair Photo
// Saves an image into public/uploads/repairs
// and adds it to the repair database.
// ==========================================

export async function uploadRepairPhoto(
  repairId: number,
  formData: FormData,
) {
  const file = formData.get("photo");

  const caption = getOptionalString(
    formData,
    "caption",
  );

  const photoType =
    getOptionalString(formData, "photoType") ??
    "intake";

  if (!(file instanceof File)) {
    throw new Error("Please select a photo.");
  }

  if (file.size === 0) {
    throw new Error("The selected photo is empty.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Only JPG, PNG, and WebP images are allowed.",
    );
  }

  const maxFileSize = 10 * 1024 * 1024;

  if (file.size > maxFileSize) {
    throw new Error(
      "The photo must be 10 MB or smaller.",
    );
  }

  const repair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
    select: {
      id: true,
    },
  });

  if (!repair) {
    throw new Error("Repair ticket not found.");
  }

  const extension = path
    .extname(file.name)
    .toLowerCase();

  const safeBaseName =
    path
      .basename(file.name, extension)
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "repair-photo";

  const uniqueFileName =
    `${repairId}-${Date.now()}-` +
    `${safeBaseName}${extension}`;

  const uploadDirectory = path.join(
    process.cwd(),
    "public",
    "uploads",
    "repairs",
  );

  await mkdir(uploadDirectory, {
    recursive: true,
  });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  await writeFile(
    path.join(uploadDirectory, uniqueFileName),
    buffer,
  );

  const imageUrl =
    `/uploads/repairs/${uniqueFileName}`;

  await prisma.repairPhoto.create({
    data: {
      repairId,
      imageUrl,
      fileName: file.name,
      caption,
      photoType,
    },
  });

  await prisma.repairHistory.create({
    data: {
      repairId,
      event: "Photo Uploaded",
      details: caption
        ? `${photoType}: ${caption}`
        : `${photoType} photo added.`,
    },
  });

  revalidatePath(`/repairs/${repairId}`);
}

// ==========================================
// Add Repair Part
// Saves a replacement part to a repair ticket.
// ==========================================

export async function addRepairPart(
  repairId: number,
  formData: FormData,
) {
  const repair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
    select: {
      id: true,
    },
  });

  if (!repair) {
    throw new Error("Repair ticket not found.");
  }

  const partName = getRequiredString(
    formData,
    "partName",
  );

  const partNumber = getOptionalString(
    formData,
    "partNumber",
  );

  const supplier = getOptionalString(
    formData,
    "supplier",
  );

  const notes = getOptionalString(
    formData,
    "notes",
  );

  const status =
    getOptionalString(formData, "status") ??
    "needed";

  const quantityValue = formData.get("quantity");
  const unitCostValue = formData.get("unitCost");
  const unitPriceValue = formData.get("unitPrice");
  const shippingCostValue =
    formData.get("shippingCost");

  const quantity =
    typeof quantityValue === "string"
      ? Number(quantityValue)
      : 1;

  const unitCost =
    typeof unitCostValue === "string" &&
    unitCostValue.trim() !== ""
      ? Number(unitCostValue)
      : 0;

  const unitPrice =
    typeof unitPriceValue === "string" &&
    unitPriceValue.trim() !== ""
      ? Number(unitPriceValue)
      : 0;

  const shippingCost =
    typeof shippingCostValue === "string" &&
    shippingCostValue.trim() !== ""
      ? Number(shippingCostValue)
      : 0;

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error(
      "Quantity must be at least 1.",
    );
  }

  if (
    Number.isNaN(unitCost) ||
    Number.isNaN(unitPrice) ||
    Number.isNaN(shippingCost)
  ) {
    throw new Error(
      "Part prices must be valid numbers.",
    );
  }

  if (
    unitCost < 0 ||
    unitPrice < 0 ||
    shippingCost < 0
  ) {
    throw new Error(
      "Part prices cannot be negative.",
    );
  }

  await prisma.repairPart.create({
    data: {
      repairId,
      partName,
      partNumber,
      supplier,
      quantity,
      unitCost,
      unitPrice,
      shippingCost,
      status,
      notes,
    },
  });

  await prisma.repairHistory.create({
    data: {
      repairId,
      event: "Part Added",
      details:
        `${quantity} × ${partName} added with ` +
        `status ${status.replaceAll("-", " ")}.`,
    },
  });

  revalidatePath(`/repairs/${repairId}`);
}

// ==========================================
// Delete Repair Part
// Removes a part and records the deletion.
// ==========================================

export async function deleteRepairPart(
  repairId: number,
  partId: number,
  _formData: FormData,
) {
  const part = await prisma.repairPart.findFirst({
    where: {
      id: partId,
      repairId,
    },
  });

  if (!part) {
    throw new Error("Repair part not found.");
  }

  await prisma.repairPart.delete({
    where: {
      id: part.id,
    },
  });

  await prisma.repairHistory.create({
    data: {
      repairId,
      event: "Part Deleted",
      details:
        `${part.quantity} × ${part.partName} ` +
        "removed from the repair.",
    },
  });

  revalidatePath(`/repairs/${repairId}`);
}

// ==========================================
// Update Labor and Tax
// Saves labor hours, hourly rate, and tax rate.
// ==========================================

export async function updateRepairPricing(
  repairId: number,
  formData: FormData,
) {
  const currentRepair =
    await prisma.repair.findUnique({
      where: {
        id: repairId,
      },
    });

  if (!currentRepair) {
    throw new Error("Repair ticket not found.");
  }

  const laborHoursValue =
    formData.get("laborHours");

  const hourlyRateValue =
    formData.get("hourlyRate");

  const taxRateValue =
    formData.get("taxRate");

  const laborHours =
    typeof laborHoursValue === "string" &&
    laborHoursValue.trim() !== ""
      ? Number(laborHoursValue)
      : 0;

  const hourlyRate =
    typeof hourlyRateValue === "string" &&
    hourlyRateValue.trim() !== ""
      ? Number(hourlyRateValue)
      : 0;

  const taxRate =
    typeof taxRateValue === "string" &&
    taxRateValue.trim() !== ""
      ? Number(taxRateValue)
      : 0;

  if (
    Number.isNaN(laborHours) ||
    Number.isNaN(hourlyRate) ||
    Number.isNaN(taxRate)
  ) {
    throw new Error(
      "Labor and tax values must be valid numbers.",
    );
  }

  if (
    laborHours < 0 ||
    hourlyRate < 0 ||
    taxRate < 0
  ) {
    throw new Error(
      "Labor and tax values cannot be negative.",
    );
  }

  await prisma.repair.update({
    where: {
      id: repairId,
    },
    data: {
      laborHours,
      hourlyRate,
      taxRate,
    },
  });

  if (
    currentRepair.laborHours !== laborHours ||
    currentRepair.hourlyRate !== hourlyRate ||
    currentRepair.taxRate !== taxRate
  ) {
    await prisma.repairHistory.create({
      data: {
        repairId,
        event: "Pricing Updated",
        details:
          `${laborHours} labor hour(s) at ` +
          `${hourlyRate.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          })} per hour, with ${taxRate}% tax.`,
      },
    });
  }

  revalidatePath(`/repairs/${repairId}`);
}

// ==========================================
// Create Customer
// Saves a new customer to the database.
// ==========================================

export async function createCustomer(
  formData: FormData,
) {
  const firstName = getRequiredString(
    formData,
    "firstName",
  );

  const lastName = getRequiredString(
    formData,
    "lastName",
  );

  const phone = getRequiredString(
    formData,
    "phone",
  );

  await prisma.customer.create({
    data: {
      firstName,
      lastName,
      phone,
      email: getOptionalString(formData, "email"),
      address: getOptionalString(
        formData,
        "address",
      ),
      city: getOptionalString(formData, "city"),
      state: getOptionalString(formData, "state"),
      zipCode: getOptionalString(
        formData,
        "zipCode",
      ),
      notes: getOptionalString(formData, "notes"),
    },
  });

  revalidatePath("/customers");

  redirect("/customers");
}