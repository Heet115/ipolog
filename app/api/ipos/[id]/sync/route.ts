import { NextRequest, NextResponse } from "next/server"
import { verifyServerAuth } from "@/lib/firebase/server-auth"
import { upstoxProvider } from "@/lib/ipo"
import {
  getIpoByIdServer,
  syncIpoFromExternalServer,
} from "@/lib/firebase/server-firestore"

export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate user from Firebase token
    const user = await verifyServerAuth(request)
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized: You must be logged in to sync IPO data.",
        },
        { status: 401 }
      )
    }

    const params = await props.params
    const ipoId = params.id?.trim()

    if (!ipoId || ipoId.includes("/")) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid IPO ID parameter is required.",
        },
        { status: 400 }
      )
    }

    // 2. Fetch existing IPO from user's Firestore collection
    const existingIpo = await getIpoByIdServer(user.uid, ipoId, user.token)
    if (!existingIpo) {
      return NextResponse.json(
        {
          success: false,
          error: "IPO not found in your tracker.",
        },
        { status: 404 }
      )
    }

    if (existingIpo.userId && existingIpo.userId !== user.uid) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: You do not have access to this IPO.",
        },
        { status: 403 }
      )
    }

    if (existingIpo.archived) {
      return NextResponse.json(
        {
          success: false,
          error: "Archived IPOs cannot be refreshed.",
        },
        { status: 400 }
      )
    }

    // 3. Ensure IPO was imported from an external API provider
    if (!existingIpo.externalId) {
      return NextResponse.json(
        {
          success: false,
          error: "Manual IPOs cannot be refreshed from an external provider.",
        },
        { status: 400 }
      )
    }

    // 4. Fetch fresh details from Upstox provider
    const externalIpo = await upstoxProvider.getIPOById(existingIpo.externalId)
    if (!externalIpo) {
      return NextResponse.json(
        {
          success: false,
          error: `Could not retrieve latest data for "${existingIpo.name}" from Upstox.`,
        },
        { status: 404 }
      )
    }

    // 5. Update only public IPO fields using user's authenticated token
    const updatedIpo = await syncIpoFromExternalServer(
      user.uid,
      existingIpo,
      externalIpo,
      user.token
    )

    return NextResponse.json({
      success: true,
      ipo: updatedIpo,
      message: `${updatedIpo.name || "IPO"} data refreshed successfully from Upstox.`,
    })
  } catch (error: unknown) {
    console.error("Error syncing IPO:", error)
    const message =
      error instanceof Error
        ? error.message
        : "Failed to refresh IPO data. Please try again later."

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    )
  }
}
