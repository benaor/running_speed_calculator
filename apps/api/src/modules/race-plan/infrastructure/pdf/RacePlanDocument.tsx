import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { type TrainingZoneKey, time } from "core";
import type { RacePlanReadModel } from "../../application/readmodels/RacePlan.readModel";
import "./fonts";

// Design source: claude.ai/design "Recap PDF" — 794×1123px at 96dpi, so the
// page is declared dpi={96} and every px value maps 1:1 onto the mockup.
const INK = "#16130F";
const PAPER = "#F4F1EC";
const ORANGE = "#FA4616";
const ORANGE_DARK = "#B4360F";
const MUTED = "#6B6459";
const FADED = "#8A8275";
const GHOST = "#9A9184";
const CARD_BORDER = "#E7E2D9";

const styles = StyleSheet.create({
  page: {
    backgroundColor: PAPER,
    paddingTop: "44px",
    paddingBottom: "34px",
    paddingHorizontal: "46px",
    fontFamily: "IBM Plex Sans",
    color: INK,
    display: "flex",
    flexDirection: "column",
  },

  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: "12px" },
  brandMark: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    backgroundColor: ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },
  brandDot: {
    width: "14px",
    height: "14px",
    borderRadius: "7px",
    borderWidth: "3.5px",
    borderColor: "#ffffff",
  },
  brandName: {
    fontFamily: "Archivo",
    fontWeight: 900,
    fontSize: "19px",
    letterSpacing: "-0.4px",
  },
  brandTagline: { fontSize: "11px", color: FADED, marginTop: "3px", letterSpacing: "0.2px" },
  headerMeta: {
    textAlign: "right",
    fontSize: "11px",
    color: MUTED,
    fontFamily: "IBM Plex Mono",
  },
  headerMetaStrong: { color: INK, fontWeight: 600 },

  hero: {
    marginTop: "26px",
    backgroundColor: INK,
    color: "#ffffff",
    borderRadius: "20px",
    paddingVertical: "30px",
    paddingHorizontal: "34px",
    position: "relative",
    overflow: "hidden",
  },
  // rgba(250,70,22,0.16) flattened onto the hero background.
  heroCircle: {
    position: "absolute",
    right: "-40px",
    top: "-40px",
    width: "180px",
    height: "180px",
    borderRadius: "90px",
    borderWidth: "22px",
    borderColor: "#3A1B10",
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "24px",
  },
  heroLabel: {
    fontSize: "11px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    color: "#FF7A50",
  },
  heroTime: {
    fontFamily: "Archivo",
    fontWeight: 900,
    fontSize: "78px",
    lineHeight: 0.9,
    letterSpacing: "-3px",
    marginTop: "12px",
    color: "#ffffff",
  },
  heroRight: { textAlign: "right", paddingBottom: "6px" },
  heroPaceLabel: {
    fontSize: "11px",
    color: GHOST,
    textTransform: "uppercase",
    letterSpacing: "0.9px",
  },
  heroPace: {
    fontFamily: "IBM Plex Mono",
    fontWeight: 600,
    fontSize: "26px",
    marginTop: "5px",
    color: "#ffffff",
  },
  heroPaceUnit: { fontSize: "14px", color: GHOST, fontWeight: 400 },
  // rgba(250,70,22,0.18) flattened onto the hero background.
  heroBadge: {
    marginTop: "12px",
    alignSelf: "flex-end",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.4px",
    backgroundColor: "#3F1C10",
    color: "#FF9068",
    paddingVertical: "6px",
    paddingHorizontal: "12px",
    borderRadius: "999px",
  },

  section: { marginTop: "22px" },
  sectionHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  sectionTitle: {
    fontFamily: "Archivo",
    fontWeight: 800,
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "1.2px",
    color: "#3A352D",
  },
  sectionHint: { fontSize: "10.5px", color: FADED, fontFamily: "IBM Plex Mono" },

  cardRow: { flexDirection: "row", gap: "10px", marginTop: "12px" },
  card: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: "1px",
    borderColor: CARD_BORDER,
    borderRadius: "13px",
    paddingVertical: "13px",
    paddingHorizontal: "14px",
  },
  zoneHead: { flexDirection: "row", alignItems: "center", gap: "7px" },
  zoneDot: { width: "10px", height: "10px", borderRadius: "5px" },
  zoneLabel: {
    fontSize: "10.5px",
    fontWeight: 700,
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: "0.3px",
  },
  zonePace: { fontFamily: "Archivo", fontWeight: 800, fontSize: "26px", marginTop: "9px" },
  zoneHint: { fontSize: "10px", color: GHOST, marginTop: "1px" },

  splitCard: { paddingHorizontal: "12px", textAlign: "center", alignItems: "center" },
  splitLabel: { fontSize: "11px", fontWeight: 700, color: ORANGE_DARK, letterSpacing: "0.2px" },
  splitCum: { fontFamily: "IBM Plex Mono", fontWeight: 600, fontSize: "20px", marginTop: "7px" },
  splitPace: { fontSize: "10px", color: GHOST, marginTop: "3px", fontFamily: "IBM Plex Mono" },

  planSection: { marginTop: "22px", flexGrow: 1 },
  planTable: {
    flexDirection: "row",
    gap: "22px",
    backgroundColor: "#ffffff",
    borderWidth: "1px",
    borderColor: CARD_BORDER,
    borderRadius: "14px",
    paddingTop: "6px",
    paddingBottom: "10px",
    paddingHorizontal: "18px",
    marginTop: "11px",
  },
  planCol: { flex: 1 },
  planHeadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: "8px",
    paddingBottom: "7px",
    borderBottomWidth: "1.5px",
    borderBottomColor: "#EDE8DF",
  },
  planHeadCell: {
    fontSize: "9.5px",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    color: FADED,
  },
  planRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: "5.5px",
    borderBottomWidth: "1px",
    borderBottomColor: "#F4F0E8",
  },
  planKm: { width: "34px", fontSize: "12px", fontWeight: 600, color: MUTED },
  planPace: {
    flex: 1,
    textAlign: "center",
    fontSize: "12.5px",
    fontWeight: 600,
    fontFamily: "IBM Plex Mono",
  },
  planCum: {
    width: "56px",
    textAlign: "right",
    fontSize: "12px",
    color: "#3A352D",
    fontFamily: "IBM Plex Mono",
  },

  footer: {
    marginTop: "auto",
    paddingTop: "14px",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "10px",
    color: GHOST,
    borderTopWidth: "1px",
    borderTopColor: "#E2DCD1",
  },
  footerBrand: { fontFamily: "Archivo", fontWeight: 800, fontSize: "10px", color: ORANGE_DARK },
});

const STRATEGY_LABEL: Record<RacePlanReadModel["strategy"], string> = {
  steady: "Allure régulière",
  negativeSplit: "Negative split",
};

const ZONE_META: Record<TrainingZoneKey, { color: string; hint: string }> = {
  footing: { color: "#FBCFBE", hint: "récupération" },
  endurance: { color: "#F79E7A", hint: "fondamentale" },
  seuil: { color: "#F86A3A", hint: "tempo" },
  vma: { color: "#FA4616", hint: "fractionné" },
};

export const RacePlanDocument = ({ data }: { data: RacePlanReadModel }) => {
  // 3 columns like the mockup; a marathon-length plan needs 4 to stay on one page.
  const splitColumns = chunk(data.splits, data.splits.length > 36 ? 4 : 3);
  const keySplits = pickKeySplits(data.splits);

  return (
    <Document title="Plan de course">
      <Page size="A4" dpi={96} style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <View style={styles.brandDot} />
            </View>
            <View>
              <Text style={styles.brandName}>PACER</Text>
              <Text style={styles.brandTagline}>Récap d'objectif de course</Text>
            </View>
          </View>
          <Text style={styles.headerMeta}>
            Généré le <Text style={styles.headerMetaStrong}>{formatToday()}</Text>
          </Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroCircle} />
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.heroLabel}>
                Temps prédit · {formatKm(data.targetDistanceKm)} km
              </Text>
              <Text style={styles.heroTime}>{formatHeroTime(data.predictedTimeSeconds)}</Text>
            </View>
            <View style={styles.heroRight}>
              <Text style={styles.heroPaceLabel}>Allure moyenne</Text>
              <Text style={styles.heroPace}>
                {time.format(data.avgPaceSeconds)}
                <Text style={styles.heroPaceUnit}> /km</Text>
              </Text>
              <Text style={styles.heroBadge}>{STRATEGY_LABEL[data.strategy]}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Allures d'entraînement</Text>
            <Text style={styles.sectionHint}>min/km</Text>
          </View>
          <View style={styles.cardRow}>
            {data.trainingPaces.map((zone) => (
              <View key={zone.zone} style={styles.card}>
                <View style={styles.zoneHead}>
                  <View style={[styles.zoneDot, { backgroundColor: ZONE_META[zone.zone].color }]} />
                  <Text style={styles.zoneLabel}>{zone.label}</Text>
                </View>
                <Text style={styles.zonePace}>{time.format(zone.secondsPerKm)}</Text>
                <Text style={styles.zoneHint}>{ZONE_META[zone.zone].hint}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Passages clés</Text>
          <View style={styles.cardRow}>
            {keySplits.map((split) => (
              <View key={split.label} style={[styles.card, styles.splitCard]}>
                <Text style={styles.splitLabel}>{split.label}</Text>
                <Text style={styles.splitCum}>{time.format(split.cumulativeSeconds)}</Text>
                <Text style={styles.splitPace}>{time.format(split.paceSeconds)}/km</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.planSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Plan kilomètre par kilomètre</Text>
            <Text style={styles.sectionHint}>
              {formatKm(data.targetDistanceKm)} km · {STRATEGY_LABEL[data.strategy]}
            </Text>
          </View>
          <View style={styles.planTable}>
            {splitColumns.map((column) => (
              <View key={column[0]?.km} style={styles.planCol}>
                <View style={styles.planHeadRow}>
                  <Text style={styles.planHeadCell}>Km</Text>
                  <Text style={styles.planHeadCell}>Allure</Text>
                  <Text style={styles.planHeadCell}>Cumul</Text>
                </View>
                {column.map((split) => (
                  <View key={split.km} style={styles.planRow}>
                    <Text style={styles.planKm}>{formatKm(split.km)}</Text>
                    <Text style={styles.planPace}>{time.format(split.paceSeconds)}</Text>
                    <Text style={styles.planCum}>{time.format(split.cumulativeSeconds)}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Estimation modèle de Riegel (exp. 1,06)</Text>
          <Text style={styles.footerBrand}>PACER</Text>
        </View>
      </Page>
    </Document>
  );
};

// Full kilometres show as integers; a fractional finish (e.g. 21.1) keeps one
// decimal, written with the French comma.
const formatKm = (km: number): string =>
  (Number.isInteger(km) ? String(km) : km.toFixed(1)).replace(".", ",");

// Hero display: "1h38:18" over an hour, "45:00" under.
const formatHeroTime = (totalSeconds: number): string => {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}h${pad(m)}:${pad(ss)}` : `${m}:${pad(ss)}`;
};

const formatToday = (): string =>
  new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(
    new Date(),
  );

// Intermediate checkpoints every 5 km (10 km beyond 25 km so a marathon still
// fits on one row of cards), plus the finish line.
const pickKeySplits = (splits: RacePlanReadModel["splits"]) => {
  const last = splits[splits.length - 1];
  if (!last) return [];
  const interval = last.km > 25 ? 10 : 5;
  const checkpoints = splits
    .filter((s) => s.km % interval === 0 && s.km < last.km)
    .map((s) => ({ ...s, label: `${s.km} km` }));
  return [...checkpoints, { ...last, label: "Arrivée" }];
};

const chunk = <T,>(items: readonly T[], columns: number): T[][] => {
  const perColumn = Math.ceil(items.length / columns);
  const out: T[][] = [];
  for (let i = 0; i < columns; i += 1) {
    const slice = items.slice(i * perColumn, (i + 1) * perColumn);
    if (slice.length > 0) out.push(slice);
  }
  return out;
};
