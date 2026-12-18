/**
 * Central atomic financial calculations for IPO Tracker.
 * All calculations adhere strictly to Section 7, 8, 14, 15, 16, 17, 18, 19, and 20 of the product specification.
 */

import type { Application } from "@/types"

/**
 * Resolves the authoritative allotted share count for an application.
 * Preserves explicit `0` values without falling back to `1 * lotSize`.
 */
export function resolveAllottedShares(
  app: Pick<
    Application,
    | "status"
    | "allottedShares"
    | "allottedLots"
    | "sharesApplied"
    | "lotsApplied"
    | "sharesSold"
  >,
  lotSize = 1
): number {
  const safeLotSize = Number.isFinite(lotSize) && lotSize > 0 ? lotSize : 1

  if (
    app.allottedShares !== undefined &&
    app.allottedShares !== null &&
    Number.isFinite(app.allottedShares) &&
    app.allottedShares >= 0
  ) {
    return app.allottedShares
  }

  if (
    app.allottedLots !== undefined &&
    app.allottedLots !== null &&
    Number.isFinite(app.allottedLots) &&
    app.allottedLots >= 0
  ) {
    return app.allottedLots * safeLotSize
  }

  if (app.status === "allotted") {
    if (
      app.sharesApplied !== undefined &&
      Number.isFinite(app.sharesApplied) &&
      app.sharesApplied > 0
    ) {
      return app.sharesApplied
    }
    if (
      app.lotsApplied !== undefined &&
      Number.isFinite(app.lotsApplied) &&
      app.lotsApplied > 0
    ) {
      return app.lotsApplied * safeLotSize
    }
  }

  if (app.status === "sold") {
    if (
      app.sharesSold !== undefined &&
      app.sharesSold !== null &&
      Number.isFinite(app.sharesSold) &&
      app.sharesSold > 0
    ) {
      return app.sharesSold
    }
    if (
      app.sharesApplied !== undefined &&
      Number.isFinite(app.sharesApplied) &&
      app.sharesApplied > 0
    ) {
      return app.sharesApplied
    }
  }

  return 0
}

/**
 * Resolves sold shares for a sold application, defaulting to allottedShares only when sharesSold is omitted.
 */
export function resolveSoldShares(
  app: Pick<Application, "sharesSold">,
  allottedShares: number
): number {
  if (
    app.sharesSold !== undefined &&
    app.sharesSold !== null &&
    Number.isFinite(app.sharesSold) &&
    app.sharesSold >= 0
  ) {
    return app.sharesSold
  }
  return Number.isFinite(allottedShares) && allottedShares >= 0
    ? allottedShares
    : 0
}

/**
 * Calculates total shares applied for given lots and lot size.
 */
export function calculateSharesApplied(lots: number, lotSize: number): number {
  if (
    !Number.isFinite(lots) ||
    lots <= 0 ||
    !Number.isFinite(lotSize) ||
    lotSize <= 0
  ) {
    return 0
  }
  return lots * lotSize
}

/**
 * Calculates total application amount blocked / applied.
 */
export function calculateAmountApplied(
  lots: number,
  lotSize: number,
  issuePrice: number
): number {
  if (
    !Number.isFinite(lots) ||
    lots <= 0 ||
    !Number.isFinite(lotSize) ||
    lotSize <= 0 ||
    !Number.isFinite(issuePrice) ||
    issuePrice <= 0
  ) {
    return 0
  }
  return lots * lotSize * issuePrice
}

/**
 * Calculates invested amount for allotted shares at issue price.
 */
export function calculateInvestment(
  allottedShares: number,
  issuePrice: number
): number {
  if (
    !Number.isFinite(allottedShares) ||
    allottedShares <= 0 ||
    !Number.isFinite(issuePrice) ||
    issuePrice <= 0
  ) {
    return 0
  }
  return allottedShares * issuePrice
}

/**
 * Calculates sale value for sold shares.
 */
export function calculateSaleValue(
  sharesSold: number,
  salePrice: number
): number {
  if (
    !Number.isFinite(sharesSold) ||
    sharesSold <= 0 ||
    !Number.isFinite(salePrice) ||
    salePrice < 0
  ) {
    return 0
  }
  return sharesSold * salePrice
}

/**
 * Calculates realized gross profit for sold shares.
 */
export function calculateRealizedGrossProfit(
  sharesSold: number,
  salePrice: number,
  issuePrice: number
): number {
  if (
    !Number.isFinite(sharesSold) ||
    sharesSold <= 0 ||
    !Number.isFinite(salePrice) ||
    salePrice < 0 ||
    !Number.isFinite(issuePrice) ||
    issuePrice < 0
  ) {
    return 0
  }
  const saleVal = calculateSaleValue(sharesSold, salePrice)
  const costVal = sharesSold * issuePrice
  return saleVal - costVal
}

/**
 * Calculates profit shared with Other Accounts based on profit only.
 * Profit share is strictly ₹0 if gross profit is negative or zero (loss/break-even).
 */
export function calculateProfitShared(
  grossProfit: number,
  profitSharePercent: number
): number {
  if (
    !Number.isFinite(grossProfit) ||
    grossProfit <= 0 ||
    !Number.isFinite(profitSharePercent) ||
    profitSharePercent <= 0
  ) {
    return 0
  }
  return grossProfit * (profitSharePercent / 100)
}

/**
 * Calculates the user's final net profit after deducting shared profit.
 */
export function calculateYourProfit(
  grossProfit: number,
  profitSharePercent: number
): number {
  if (!Number.isFinite(grossProfit) || grossProfit === 0) return 0
  const shared = calculateProfitShared(grossProfit, profitSharePercent)
  return grossProfit - shared
}
