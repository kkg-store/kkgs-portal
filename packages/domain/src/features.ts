export type FeatureFlagKey =
  | "feature.rashan_lists" // S01
  | "feature.group_orders" // S02
  | "feature.substitution_chat" // S03
  | "feature.list_from_photo" // S04
  | "feature.todays_rates_board" // S05
  | "feature.shelf_qr_labels" // S06
  | "feature.pickup_queue" // S07
  | "feature.load_shedding_mode" // S08
  | "feature.committee_manager" // S09
  | "feature.eid_ramadan_mode" // S10
  | "feature.udhaar_guardrails" // S11
  | "feature.khata_time_machine" // S12
  | "feature.voice_mode" // S13
  | "feature.hisaab_mirror" // S14
  | "feature.cash_handover_chain" // S15
  | "feature.pod_code" // S16
  | "feature.shift_handover" // S17
  | "feature.task_board" // S18
  | "feature.expiry_rescue" // S19
  | "feature.demand_sparks" // S20
  | "feature.supplier_price_memory" // S21
  | "feature.event_quotes" // S22
  | "feature.route_sheet" // S23
  | "feature.khata_pause" // S24
  | "feature.household_permissions" // S25
  | "feature.whatsapp_inbox" // S26
  | "feature.quiet_shop_mode" // S27
  | "feature.digital_bill_book" // S28
  | "feature.ocr_bill_capture" // S29
  | "feature.offline_pos" // Core
  | "feature.dead_stock_alerts" // S32
  | "feature.staff_scorecards" // S33
  | "feature.rider_earnings_mirror" // S34
  | "feature.customer_quiet_hours" // S35
  | "feature.ai_copilot" // S36 Owner Copilot
  | "feature.ai_storefront_helper" // S36 Storefront Helper
  | "feature.whatsapp_cloud_api";

export const DEFAULT_FEATURE_FLAGS: Record<FeatureFlagKey, boolean> = {
  "feature.rashan_lists": true,
  "feature.group_orders": false,
  "feature.substitution_chat": true,
  "feature.list_from_photo": false,
  "feature.todays_rates_board": true,
  "feature.shelf_qr_labels": true,
  "feature.pickup_queue": true,
  "feature.load_shedding_mode": true,
  "feature.committee_manager": false,
  "feature.eid_ramadan_mode": false,
  "feature.udhaar_guardrails": true,
  "feature.khata_time_machine": true,
  "feature.voice_mode": false,
  "feature.hisaab_mirror": true,
  "feature.cash_handover_chain": true,
  "feature.pod_code": true,
  "feature.shift_handover": true,
  "feature.task_board": true,
  "feature.expiry_rescue": true,
  "feature.demand_sparks": true,
  "feature.supplier_price_memory": true,
  "feature.event_quotes": false,
  "feature.route_sheet": true,
  "feature.khata_pause": true,
  "feature.household_permissions": true,
  "feature.whatsapp_inbox": true,
  "feature.quiet_shop_mode": false,
  "feature.digital_bill_book": true,
  "feature.ocr_bill_capture": false,
  "feature.offline_pos": true,
  "feature.dead_stock_alerts": true,
  "feature.staff_scorecards": false,
  "feature.rider_earnings_mirror": true,
  "feature.customer_quiet_hours": true,
  "feature.ai_copilot": true,
  "feature.ai_storefront_helper": true,
  "feature.whatsapp_cloud_api": false,
};

export function isFeatureEnabled(
  overrides: Partial<Record<FeatureFlagKey, boolean>>,
  key: FeatureFlagKey
): boolean {
  return overrides[key] ?? DEFAULT_FEATURE_FLAGS[key];
}
