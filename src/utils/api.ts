export const API_BASE = "http://localhost/myapp/backend";

type ApiResult = {
  status?: string;
  message?: string;
  token?: string;
  user?: Record<string, unknown>;
  data?: unknown;
};

function getAuthToken(): string {
  return localStorage.getItem("campusmitra_token") || "";
}

async function safeParseResponse(res: Response): Promise<ApiResult> {
  const contentType = res.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return (await res.json()) as ApiResult;
  }

  const text = await res.text();
  return {
    status: "error",
    message: text ? `Server returned non-JSON response (${res.status})` : "Server error",
  };
}

async function post<T extends ApiResult>(path: string, body: Record<string, unknown>, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = (await safeParseResponse(res)) as T;

  if (!res.ok || data.status === "error") {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function loginAPI(email: string, password: string) {
  return post<{ status: string; token?: string; message?: string; user?: Record<string, unknown> }>("/login", {
    email,
    password,
  });
}

export async function registerAPI(name: string, email: string, password: string) {
  return post<{ status: string; message?: string }>("/register", {
    name,
    email,
    password,
  });
}

export async function chatAPI(message: string) {
  return post<{ status: string; message?: string; data?: unknown }>("/chat", { message }, true);
}

export async function resetChatAPI() {
  return post<{ status: string; message?: string }>("/chat", { reset: true }, true);
}
