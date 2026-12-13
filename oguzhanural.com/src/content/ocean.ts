export const names = [
  "Alan Turing",
  "Ada Lovelace",
  "Claude Shannon",
  "John von Neumann",
  "Emmy Noether",
  "Grace Hopper",
  "Carl Friedrich Gauss",
  "Edsger Dijkstra",
  "Katherine Johnson",
  "Donald Knuth",
  "Leonhard Euler",
  "Cahit Arf",
  "Srinivasa Ramanujan",
  "Maryam Mirzakhani",
  "George Boole",
  "Alonzo Church",
];
export function binary(name: string) {
  return Array.from(new TextEncoder().encode(name), (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join("");
}
