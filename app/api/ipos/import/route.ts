import { NextRequest, NextResponse } from "next/server"
import { verifyServerAuth } from "@/lib/firebase/server-auth"
import { upstoxProvider } from "@/lib/ipo"
import {
  createIpoFromExternalServer,
  findIpoByExternalIdServer,
} from "@/lib/firebase/server-firestore"

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user from Firebase token
    const user = await verifyServerAuth(request)
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized: You must be logged in to import IPOs.",
        },
        { status: 401 }
      )
    }

    // 2. Validate request payload
    const body = await request.json().catch(() => ({}))
    const externalId =
      typeof body.externalId === "string" ? body.externalId.trim() : ""
    const provider =
      typeof body.provider === "string" && body.provider.trim()
        ? body.provider.trim()
        : "upstox"

    if (!externalId || externalId.includes("/")) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid External IPO ID is required.",
        },
        { status: 400 }
      )
    }

    if (provider !== "upstox") {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported IPO provider "${provider}".`,
        },
        { status: 400 }
      )
    }

    // 3. Duplicate prevention: Check if already imported
    const existingIpo = await findIpoByExternalIdServer(
      user.uid,
      provider,
      externalId,
      user.token
    )
    if (existingIpo) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        created: false,
        ipo: existingIpo,
        message: `${existingIpo.name} is already in your IPO tracker.`,
      })
    }

    // 4. Fetch detailed IPO information from Upstox provider
    const externalIpo = await upstoxProvider.getIPOById(externalId)
    if (!externalIpo) {
      return NextResponse.json(
        {
          success: false,
          error: `IPO with ID "${externalId}" was not found on Upstox.`,
        },
        { status: 404 }
      )
    }

    // 5. Create IPO in the user's Firestore collection using their authenticated token
    const createdIpo = await createIpoFromExternalServer(
      user.uid,
      externalIpo,
      user.token
    )

    return NextResponse.json({
      success: true,
      alreadyExists: false,
      created: true,
      ipo: createdIpo,
      message: `${externalIpo.name} imported successfully.`,
    })
  } catch (error: unknown) {
    console.error("Error importing IPO:", error)
    const message =
      error instanceof Error
        ? error.message
        : "Failed to import IPO. Please try again later."

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    )
  }
}
