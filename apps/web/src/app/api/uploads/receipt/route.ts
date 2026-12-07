import { NextResponse } from "next/server";
import { uploadReceiptFile } from "../../../../lib/storage/fileStorage";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      fileName?: string;
      mimeType?: string;
      dataBase64?: string;
    };

    if (!body.dataBase64 || !body.fileName) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Receipt image (fileName + dataBase64) is required.",
          },
        },
        { status: 400 }
      );
    }

    const result = await uploadReceiptFile({
      fileName: body.fileName,
      mimeType: body.mimeType || "image/png",
      dataBase64: body.dataBase64,
    });

    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INTERNAL_ERROR",
          message: err instanceof Error ? err.message : "Upload failed",
        },
      },
      { status: 500 }
    );
  }
}
