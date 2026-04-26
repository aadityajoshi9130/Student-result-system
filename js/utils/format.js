window.format = {
  dateTime(ts) {
    const date = new Date(ts);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },
  percentage(value) {
    return `${value.toFixed(1)}%`;
  },
};
