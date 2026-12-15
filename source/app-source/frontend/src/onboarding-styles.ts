import { makeStyles } from "@/src/theme";
import { radius, space, font } from "@/src/ui";
export { Button, Ionicons, space, font } from "@/src/ui";

export const makeStylesOnboarding = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surfaceInverse },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: space.xl },
  brand: { color: c.onSurfaceInverse, fontSize: font.sm, fontWeight: "700", letterSpacing: 2 },
  skip: { color: c.onSurfaceInverse, fontSize: font.lg, padding: space.sm, opacity: 0.85 },
  bottom: { flex: 1, justifyContent: "flex-end", paddingHorizontal: space.xl, gap: space.xl },
  title: { color: c.onSurfaceInverse, fontSize: font.display, fontWeight: "700", letterSpacing: -0.8, lineHeight: 38 },
  body: { color: c.onSurfaceInverse, fontSize: font.lg, lineHeight: 25, opacity: 0.9 },
  light: { color: c.brandSecondary },
  dots: { flexDirection: "row", gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: c.muted },
  dotActive: { width: 24, backgroundColor: c.brandSecondary },
}));
