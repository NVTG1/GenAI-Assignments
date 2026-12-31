const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8001/api";

export async function api(path, method = "GET", body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    ...(body === undefined
      ? {}
      : { body: JSON.stringify(body) })
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Server returned an invalid response");
  }

  if (!response.ok) {
    throw new Error(
      data.error || data.message || "Something went wrong"
    );
  }

  return data;
}
