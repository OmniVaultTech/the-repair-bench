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

// Converts a FormData value into a required string.
function getRequiredString(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${fieldName} is required.`);
  }

  return value.trim();
}

// Converts an empty form value into null.
// Prisma uses null for optional database fields.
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

// ==========================================
// Create Repair Ticket
// Receives the submitted repair form and saves
// a new Repair row into the database.
// ==========================================

export async function createRepair(formData: FormData) {
  const estimatedCostValue = formData.get("estimatedCost");

  // Convert the estimated cost from form text into a number.
  // Leave it null when no cost was entered.
  const estimatedCost =
    typeof estimatedCostValue === "string" &&
    estimatedCostValue.trim() !== ""
      ? Number(estimatedCostValue)
      : null;

  // Stop the save if an invalid cost was entered.
  if (estimatedCost !== null && Number.isNaN(estimatedCost)) {
    throw new Error("Estimated cost must be a valid number.");
  }

  // Create and save the new repair ticket.
  const repair = await prisma.repair.create({
    data: {
      customerName: getRequiredString(formData, "customerName"),
      phoneNumber: getRequiredString(formData, "phoneNumber"),

      deviceType: getRequiredString(formData, "deviceType"),
      brand: getRequiredString(formData, "brand"),
      model: getRequiredString(formData, "model"),
      serialNumber: getRequiredString(formData, "serialNumber"),

      devicePassword: getOptionalString(formData, "devicePassword"),
      accessories: getOptionalString(formData, "accessories"),
      priority: getRequiredString(formData, "priority"),
      status: getRequiredString(formData, "status"),
      reportedProblem: getRequiredString(formData, "reportedProblem"),

      estimatedCost,
      technician: getOptionalString(formData, "technician"),
      technicianNotes: getOptionalString(formData, "technicianNotes"),
    },
  });
    await prisma.repairHistory.create({
        data: {
            repairId: repair.id,
            event: "Repair Created",
            details: "Repair ticket checked into the shop."
        }
    })
  // Refresh the repair list so the new ticket appears.
  revalidatePath("/repairs");

  // Send the technician back to the Repairs page.
  redirect("/repairs");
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
  // Load the current repair before updating it.
  // We need the old values so we can compare changes.
  const currentRepair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
  });

  if (!currentRepair) {
    throw new Error("Repair ticket not found.");
  }

  const estimatedCostValue = formData.get("estimatedCost");

  // Convert the estimated cost into a number.
  // Leave it null when the field is empty.
  const estimatedCost =
    typeof estimatedCostValue === "string" &&
    estimatedCostValue.trim() !== ""
      ? Number(estimatedCostValue)
      : null;

  if (estimatedCost !== null && Number.isNaN(estimatedCost)) {
    throw new Error("Estimated cost must be a valid number.");
  }

  // Read the new values from the form.
  const priority = getRequiredString(formData, "priority");
  const status = getRequiredString(formData, "status");
  const technician = getOptionalString(formData, "technician");
  const technicianNotes = getOptionalString(
    formData,
    "technicianNotes",
  );

  // Update the repair ticket.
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

  // ==========================================
  // Build history entries for changed fields.
  // ==========================================

  const historyEntries: {
    repairId: number;
    event: string;
    details: string | null;
  }[] = [];

  // Log status changes.
  if (currentRepair.status !== status) {
    historyEntries.push({
      repairId,
      event: "Status Changed",
      details: `${currentRepair.status.replaceAll("-", " ")} → ${status.replaceAll("-", " ")}`,
    });
  }

  // Log priority changes.
  if (currentRepair.priority !== priority) {
    historyEntries.push({
      repairId,
      event: "Priority Changed",
      details: `${currentRepair.priority} → ${priority}`,
    });
  }

  // Log technician changes.
  if (currentRepair.technician !== technician) {
    historyEntries.push({
      repairId,
      event: "Technician Changed",
      details: `${currentRepair.technician ?? "Unassigned"} → ${
        technician ?? "Unassigned"
      }`,
    });
  }

  // Log estimated cost changes.
  if (currentRepair.estimatedCost !== estimatedCost) {
    const oldCost =
      currentRepair.estimatedCost === null
        ? "Not entered"
        : currentRepair.estimatedCost.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
          });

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

  // Log technician note changes.
  if (currentRepair.technicianNotes !== technicianNotes) {
    historyEntries.push({
      repairId,
      event: "Technician Notes Updated",
      details: technicianNotes
        ? "Technician notes were updated."
        : "Technician notes were cleared.",
    });
  }

  // Save all history entries at once.
  if (historyEntries.length > 0) {
    await prisma.repairHistory.createMany({
      data: historyEntries,
    });
  }

  // Refresh pages that show this repair.
  revalidatePath("/repairs");
  revalidatePath(`/repairs/${repairId}`);

  // Return to the repair details page.
  redirect(`/repairs/${repairId}`);
}
// ==========================================
// Upload Repair Photo
// Saves the image file into public/uploads/repairs
// and creates a database record for the photo.
// ==========================================

export async function uploadRepairPhoto(
  repairId: number,
  formData: FormData,
) {
  // Read the uploaded file from the form.
  const file = formData.get("photo");

  // Read the optional photo details.
  const caption = getOptionalString(formData, "caption");
  const photoType =
    getOptionalString(formData, "photoType") ?? "intake";

  // Make sure the submitted value is actually a file.
  if (!(file instanceof File)) {
    throw new Error("Please select a photo.");
  }

  // Stop empty uploads.
  if (file.size === 0) {
    throw new Error("The selected photo is empty.");
  }

  // Only allow common image formats.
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

  // Limit uploads to 10 MB.
  const maxFileSize = 10 * 1024 * 1024;

  if (file.size > maxFileSize) {
    throw new Error("The photo must be 10 MB or smaller.");
  }

  // Confirm the repair exists before saving the photo.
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

  // Create a safe filename.
  const extension = path.extname(file.name).toLowerCase();

  const safeBaseName =
    path
      .basename(file.name, extension)
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "repair-photo";

  const uniqueFileName =
    `${repairId}-${Date.now()}-${safeBaseName}${extension}`;

  // Create the upload directory if it does not exist.
  const uploadDirectory = path.join(
    process.cwd(),
    "public",
    "uploads",
    "repairs",
  );

  await mkdir(uploadDirectory, {
    recursive: true,
  });

  // Convert the browser File into bytes and save it.
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  await writeFile(
    path.join(uploadDirectory, uniqueFileName),
    buffer,
  );

  // Save the public image path in the database.
  const imageUrl = `/uploads/repairs/${uniqueFileName}`;

  await prisma.repairPhoto.create({
    data: {
      repairId,
      imageUrl,
      fileName: file.name,
      caption,
      photoType,
    },
  });

  // Add the upload to the repair timeline.
  await prisma.repairHistory.create({
    data: {
      repairId,
      event: "Photo Uploaded",
      details: caption
        ? `${photoType}: ${caption}`
        : `${photoType} photo added.`,
    },
  });

  // Refresh the repair details page.
  revalidatePath(`/repairs/${repairId}`);
}