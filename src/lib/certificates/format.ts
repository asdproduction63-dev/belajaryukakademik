const issueDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** "26 Desember 2026", in Jakarta time on the server and in the browser alike. */
export function formatIssueDate(issuedAt: number): string {
  return issueDate.format(issuedAt);
}
