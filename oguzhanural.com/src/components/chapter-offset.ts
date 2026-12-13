export function chapterOffset(top: number, bottom: number, height: number) {
  if (bottom - top <= height) return (top + bottom - height) / 2;
  return Math.max(top, 0) + Math.min(bottom - height, 0);
}
