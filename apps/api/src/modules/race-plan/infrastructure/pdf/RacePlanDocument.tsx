import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { time } from "core";
import type { RacePlanReadModel } from "../../application/readmodels/RacePlan.readModel";

// Bun constraint: standard fonts only (Helvetica) and explicit CSS units.
const styles = StyleSheet.create({
  page: {
    paddingVertical: "36px",
    paddingHorizontal: "40px",
    fontSize: "10px",
    fontFamily: "Helvetica",
    color: "#1a1a1a",
  },
  title: { fontSize: "22px", fontFamily: "Helvetica-Bold", marginBottom: "4px" },
  subtitle: { fontSize: "11px", color: "#666666", marginBottom: "20px" },
  heroRow: { flexDirection: "row", marginBottom: "24px" },
  heroBlock: { flex: 1 },
  heroLabel: { fontSize: "9px", color: "#888888", marginBottom: "3px" },
  heroValue: { fontSize: "20px", fontFamily: "Helvetica-Bold" },
  sectionTitle: {
    fontSize: "12px",
    fontFamily: "Helvetica-Bold",
    marginTop: "12px",
    marginBottom: "8px",
  },
  table: { borderTop: "1px solid #dddddd" },
  row: {
    flexDirection: "row",
    borderBottom: "1px solid #dddddd",
    paddingVertical: "5px",
  },
  headerRow: { backgroundColor: "#f4f4f4" },
  cell: { flex: 1, paddingHorizontal: "6px" },
  cellRight: { flex: 1, paddingHorizontal: "6px", textAlign: "right" },
  headerText: { fontFamily: "Helvetica-Bold", fontSize: "9px", color: "#555555" },
});

const STRATEGY_LABEL: Record<RacePlanReadModel["strategy"], string> = {
  steady: "Allure régulière",
  negativeSplit: "Negative split",
};

export const RacePlanDocument = ({ data }: { data: RacePlanReadModel }) => (
  <Document title="Plan de course">
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>Plan de course</Text>
      <Text style={styles.subtitle}>
        {data.targetDistanceKm} km — {STRATEGY_LABEL[data.strategy]}
      </Text>

      <View style={styles.heroRow}>
        <View style={styles.heroBlock}>
          <Text style={styles.heroLabel}>Temps prédit</Text>
          <Text style={styles.heroValue}>{time.format(data.predictedTimeSeconds)}</Text>
        </View>
        <View style={styles.heroBlock}>
          <Text style={styles.heroLabel}>Allure moyenne</Text>
          <Text style={styles.heroValue}>{time.format(data.avgPaceSeconds)} /km</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Allures d'entraînement</Text>
      <View style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={[styles.cell, styles.headerText]}>Zone</Text>
          <Text style={[styles.cellRight, styles.headerText]}>Allure (min/km)</Text>
        </View>
        {data.trainingPaces.map((zone) => (
          <View key={zone.zone} style={styles.row}>
            <Text style={styles.cell}>{zone.label}</Text>
            <Text style={styles.cellRight}>{time.format(zone.secondsPerKm)}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Splits</Text>
      <View style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={[styles.cell, styles.headerText]}>Km</Text>
          <Text style={[styles.cellRight, styles.headerText]}>Allure</Text>
          <Text style={[styles.cellRight, styles.headerText]}>Passage cumulé</Text>
        </View>
        {data.splits.map((split) => (
          <View key={split.km} style={styles.row}>
            <Text style={styles.cell}>{formatKm(split.km)}</Text>
            <Text style={styles.cellRight}>{time.format(split.paceSeconds)}</Text>
            <Text style={styles.cellRight}>{time.format(split.cumulativeSeconds)}</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

// Full kilometres show as integers; a fractional finish (e.g. 21.1) keeps one decimal.
const formatKm = (km: number): string => (Number.isInteger(km) ? String(km) : km.toFixed(1));
