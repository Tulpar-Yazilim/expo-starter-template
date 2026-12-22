type ErrorMessage = { code?: string; description?: string };

type ErrorBody =
  Array<ErrorMessage> | { messages?: Array<ErrorMessage>; message?: string };

function messagesOf(error: unknown): Array<ErrorMessage> {
  const body = (error as { response?: { data?: ErrorBody } } | null)?.response
    ?.data;
  if (Array.isArray(body)) {
    return body;
  }
  if (Array.isArray(body?.messages)) {
    return body.messages;
  }
  return typeof body?.message === 'string'
    ? [{ description: body.message }]
    : [];
}

/** Whether the API refused a request with this code. */
export function hasErrorCode(error: unknown, code: string): boolean {
  return messagesOf(error).some((message) => message?.code === code);
}

/** The API's own words for a failed request; undefined when it sent none. */
export function errorDescription(error: unknown): string | undefined {
  return messagesOf(error).find((message) => message?.description)?.description;
}
