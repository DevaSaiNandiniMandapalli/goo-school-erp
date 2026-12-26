export function thisMonth(): string {
  return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
