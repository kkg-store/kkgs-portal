import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { formatPkr, paisa } from "@dukaan/domain";
import {
  NativeAnimatedMoney,
  NativeConfirmHoldButton,
  NativeHashChainPulse,
  NativeRubberStamp,
} from "../components/MobileAnimations";
import { usePortal } from "../services/store";
import { s } from "../styles/shared";
import { KKGS_THEME } from "../theme";

export function KhataScreen() {
  const {
    khataParties,
    khataEntries,
    addKhataEntry,
    confirmKhataPartialPayment,
    role,
    sendComms,
  } = usePortal();

  const [selectedId, setSelectedId] = useState(khataParties[0]?.id ?? "party-1");
  const [amountRs, setAmountRs] = useState("");
  const [note, setNote] = useState("");
  const [reminderSent, setReminderSent] = useState(false);

  const selectedParty =
    khataParties.find((p) => p.id === selectedId) ?? khataParties[0];
  const partyEntries = khataEntries.filter((e) => e.partyId === selectedParty?.id);
  const totalKhataPaisa = khataParties.reduce((sum, p) => sum + p.balancePaisa, 0);
  const canConfirmPartial =
    role === "OWNER" || role === "MANAGER" || role === "SUPER_ADMIN";

  return (
    <View style={s.stack}>
      <View style={s.card}>
        <Text style={s.cardTitle}>Khata Ledger (/app/khata)</Text>
        <NativeAnimatedMoney valuePaisa={totalKhataPaisa} style={s.kpiValue} />
        <Text style={s.muted}>Total Receivable across {khataParties.length} parties</Text>

        <View style={[s.wrapRow, { marginTop: 10 }]}>
          {khataParties.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => {
                setSelectedId(p.id);
                setReminderSent(false);
              }}
              style={[s.pillBtn, p.id === selectedParty?.id && s.pillBtnActive]}
            >
              <Text
                style={[
                  s.pillText,
                  p.id === selectedParty?.id && s.pillTextActive,
                ]}
              >
                {p.name} ({formatPkr(paisa(p.balancePaisa))})
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {selectedParty ? (
        <View style={s.card}>
          <View style={s.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={s.cardTitle}>{selectedParty.name}</Text>
              <Text style={s.itemSub}>
                {selectedParty.mohalla} · {selectedParty.phone}
              </Text>
              <Text style={s.kpiValue}>
                {formatPkr(paisa(selectedParty.balancePaisa))}
              </Text>
            </View>
            {selectedParty.partialConfirmed ? (
              <NativeRubberStamp label="WASOOL" />
            ) : null}
          </View>

          <Text style={[s.muted, { marginTop: 6 }]}>
            Credit Limit: {formatPkr(paisa(selectedParty.creditLimitPaisa))}
          </Text>

          {/* Add Entry */}
          <View style={[s.stack, { marginTop: 10 }]}>
            <TextInput
              value={amountRs}
              onChangeText={setAmountRs}
              placeholder="Amount in Rs (e.g. 500)"
              placeholderTextColor={KKGS_THEME.inkMuted}
              keyboardType="numeric"
              style={s.input}
            />
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Note (e.g. Partial payment at counter)"
              placeholderTextColor={KKGS_THEME.inkMuted}
              style={s.input}
            />
            <View style={s.rowGap}>
              <Pressable
                style={[s.dangerBtn, { flex: 1 }]}
                onPress={async () => {
                  const amt = Math.round((Number(amountRs) || 0) * 100);
                  if (amt <= 0) return;
                  await addKhataEntry({
                    partyId: selectedParty.id,
                    direction: "UDHAAR_GIVEN",
                    amountPaisa: amt,
                    note: note.trim() || "Udhaar Given",
                  });
                  setAmountRs("");
                  setNote("");
                }}
              >
                <Text style={s.primaryBtnText}>+ Udhaar</Text>
              </Pressable>
              <Pressable
                style={[s.emeraldBtn, { flex: 1 }]}
                onPress={async () => {
                  const amt = Math.round((Number(amountRs) || 0) * 100);
                  if (amt <= 0) return;
                  await addKhataEntry({
                    partyId: selectedParty.id,
                    direction: "PAISE_MILE",
                    amountPaisa: amt,
                    note: note.trim() || "Paise Mile (Wasooli)",
                  });
                  setAmountRs("");
                  setNote("");
                }}
              >
                <Text style={s.primaryBtnText}>− Wasooli</Text>
              </Pressable>
            </View>
          </View>

          {/* Manual Partial Payment Confirm + Reminder */}
          <View style={[s.rowGap, { marginTop: 10 }]}>
            {canConfirmPartial ? (
              <View style={{ flex: 1 }}>
                <NativeConfirmHoldButton
                  label="Confirm Partial Payment"
                  onConfirmed={() => confirmKhataPartialPayment(selectedParty.id)}
                />
              </View>
            ) : (
              <Pressable style={[s.pillBtn, { flex: 1 }]}>
                <Text style={s.pillText}>Owner/Mgr Only</Text>
              </Pressable>
            )}
            <Pressable
              style={[s.pillBtnWarn, { flex: 1, alignItems: "center" }]}
              onPress={() => {
                sendComms(
                  "WHATSAPP",
                  selectedParty.phone,
                  `Assalam-o-Alaikum ${selectedParty.name}, aapka KKGS Khata balance ${formatPkr(
                    paisa(selectedParty.balancePaisa)
                  )} hai.`
                );
                setReminderSent(true);
              }}
            >
              <Text style={s.pillText}>Send WhatsApp Reminder</Text>
            </Pressable>
          </View>
          {reminderSent ? (
            <Text style={[s.successText, { marginTop: 6 }]}>
              Reminder logged in Comms!
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Ledger History */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Hash-Chained Ledger History</Text>
        {partyEntries.length === 0 ? (
          <Text style={s.itemSub}>No entries for this party yet.</Text>
        ) : (
          partyEntries.map((e) => (
            <View key={e.id} style={s.listRow}>
              <View style={{ flex: 1 }}>
                <Text style={s.itemTitle}>{e.note}</Text>
                <Text style={s.muted}>
                  {e.direction}
                  {e.confirmedBy ? ` · ${e.confirmedBy}` : ""}
                </Text>
                <NativeHashChainPulse hash={e.hash} />
              </View>
              <Text
                style={
                  e.direction === "PAISE_MILE" ? s.successText : s.dangerText
                }
              >
                {e.direction === "PAISE_MILE" ? "−" : "+"}
                {formatPkr(paisa(e.amountPaisa))}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
