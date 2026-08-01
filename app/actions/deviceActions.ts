"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";

// ==========================================
// Create Device
// Saves a device and links it to an existing
// customer.
// ==========================================

export async function createDevice(formData: FormData) {
  const customerId = Number(formData.get("customerId"));

  const deviceType =
    formData.get("deviceType")?.toString().trim() || "";

  const brand =
    formData.get("brand")?.toString().trim() || "";

  const model =
    formData.get("model")?.toString().trim() || "";

  const serialNumber =
    formData.get("serialNumber")?.toString().trim() || "";

  const color =
    formData.get("color")?.toString().trim() || "";

  const storage =
    formData.get("storage")?.toString().trim() || "";

  const purchaseDateValue =
    formData.get("purchaseDate")?.toString().trim() || "";

  const notes =
    formData.get("notes")?.toString().trim() || "";

  // Validate required fields.
  if (
    !Number.isInteger(customerId) ||
    customerId <= 0
  ) {
    throw new Error("Please select a valid customer.");
  }

  if (!deviceType || !brand || !model) {
    throw new Error(
      "Device type, brand, and model are required.",
    );
  }

  // Make sure the selected customer exists.
  const customer = await prisma.customer.findUnique({
    where: {
      id: customerId,
    },
  });

  if (!customer) {
    throw new Error("Customer not found.");
  }

  // Save the device.
  const device = await prisma.device.create({
    data: {
      customerId,
      deviceType,
      brand,
      model,
      serialNumber: serialNumber || null,
      color: color || null,
      storage: storage || null,
      purchaseDate: purchaseDateValue
        ? new Date(`${purchaseDateValue}T00:00:00`)
        : null,
      notes: notes || null,
    },
  });

  // Refresh pages that display devices.
  revalidatePath("/devices");
  revalidatePath(`/customers/${customerId}`);

  // Open the new device profile.
  redirect(`/devices/${device.id}`);
}