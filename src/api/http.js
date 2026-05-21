export async function httpGet(url, params = {}) {
  const query = new URLSearchParams(params).toString();
  const finalUrl = query ? `${url}?${query}` : url;

  // token localStorage se uthao
  const token = localStorage.getItem("apiKey");

  const res = await fetch(finalUrl, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API request failed");
  }

  return res.json();
}

export async function httpPost(url, body = {}) {
  // token localStorage se uthao
  const token = localStorage.getItem("apiKey");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API request failed");
  }

  return res.json();
}