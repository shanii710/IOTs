export function matchesTopic(filter, topic) {
  const filterParts = filter.split("/");
  const topicParts = topic.split("/");
  if (
    topic.startsWith("$") &&
    (filterParts[0] === "#" || filterParts[0] === "+")
  ) {
    return false;
  }
  for (let index = 0; index < filterParts.length; index += 1) {
    if (filterParts[index] === "#") return true;
    if (topicParts[index] === undefined) return false;
    if (filterParts[index] !== "+" && filterParts[index] !== topicParts[index]) {
      return false;
    }
  }
  return filterParts.length === topicParts.length;
}

export function validateTopic(topic) {
  if (!topic) return "Enter a topic name.";
  if (new TextEncoder().encode(topic).length > 65_535) {
    return "Topic names must be at most 65,535 bytes.";
  }
  if (topic.includes("+") || topic.includes("#") || topic.includes("\0")) {
    return "Published topic names cannot contain +, #, or a null character.";
  }
  return "";
}

export function validateFilter(filter) {
  if (!filter) return "Enter a subscription filter.";
  if (new TextEncoder().encode(filter).length > 65_535) {
    return "Subscription filters must be at most 65,535 bytes.";
  }
  const parts = filter.split("/");
  const invalidWildcard = parts.some(
    (part, index) =>
      (part.includes("#") && (part !== "#" || index !== parts.length - 1)) ||
      (part.includes("+") && part !== "+"),
  );
  if (invalidWildcard || filter.includes("\0")) {
    return "# must be the final whole level; + must be a whole level.";
  }
  return "";
}
