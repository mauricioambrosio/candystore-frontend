// the text the backend sent with a 400 answer, or the given text for any other failure
export function getErrorText(error, otherwise) {
  const { status, data } = error.response || {};
  return status === 400 && typeof data === "string" && data ? data : otherwise;
}
