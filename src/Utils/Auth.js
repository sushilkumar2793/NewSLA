const KEY = "token";

export const setToken = (token) => localStorage.setItem(KEY, token);
export const getToken = () => localStorage.getItem(KEY);
export const clearToken = () => {localStorage.removeItem(KEY);
    localStorage.removeItem("apiKey");
}
export const isAuthed = () => Boolean(getToken());
