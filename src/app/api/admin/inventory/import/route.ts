import { NextResponse } from "next/server";
import { importInventorySchema } from "@/lib/validators/inventory";
import { importInventory } from "@/services/inventory.service";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = importInventorySchema.parse(json);
    const data = await importInventory(payload);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể nhập kho" },
      { status: 500 },
    );
  }
}
