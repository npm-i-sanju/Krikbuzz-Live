export function buildLeaderboard(rows, user) {
  const standings = rows.map((row) => ({
    userId: String(row._id),
    name: row.name,
    points: row.points,
  }));
  const userId = user ? String(user._id) : null;

  if (user && !standings.some((entry) => entry.userId === userId)) {
    standings.push({ userId, name: user.name, points: 0 });
  }

  standings.sort(
    (a, b) =>
      b.points - a.points ||
      a.name.localeCompare(b.name) ||
      a.userId.localeCompare(b.userId),
  );

  const ranked = standings.map((entry, index) => ({ ...entry, rank: index + 1 }));
  return {
    leaderboard: ranked.slice(0, 4),
    player: user ? ranked.find((entry) => entry.userId === userId) : null,
  };
}
