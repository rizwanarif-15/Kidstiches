import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AdminRole = "Super Admin" | "Manager" | "Staff";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AdminRole;
  createdAt: string;
};

export const PRIMARY_ADMIN: AdminUser = {
  id: "admin-primary-rizwan",
  name: "Rizwan Arif",
  email: "rizwan.arif1565@gmail.com",
  password: "CGArtist1110",
  role: "Super Admin",
  createdAt: "2026-09-11T00:00:00.000Z",
};

const SESSION_KEY = "kidsstitch-admin-session";
const USERS_STORAGE_KEY = "kidsstitch-admin-users";

type AdminAuthValue = {
  ready: boolean;
  isAuthenticated: boolean;
  currentUser: AdminUser | null;
  users: AdminUser[];
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  addUser: (payload: {
    name: string;
    email: string;
    password: string;
    role?: AdminRole;
  }) => { success: boolean; error?: string };
  removeUser: (id: string) => { success: boolean; error?: string };
};

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

function readStoredUsers(): AdminUser[] {
  if (typeof window === "undefined") return [PRIMARY_ADMIN];
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([PRIMARY_ADMIN]));
      return [PRIMARY_ADMIN];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([PRIMARY_ADMIN]));
      return [PRIMARY_ADMIN];
    }

    // Ensure PRIMARY_ADMIN is always present and updated with latest credentials
    const hasPrimary = parsed.some(
      (u: AdminUser) => u.email?.toLowerCase() === PRIMARY_ADMIN.email.toLowerCase(),
    );
    if (!hasPrimary) {
      const merged = [PRIMARY_ADMIN, ...parsed];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }

    // Always keep PRIMARY_ADMIN credentials synced
    const synced: AdminUser[] = parsed.map((u: AdminUser) =>
      u.email?.toLowerCase() === PRIMARY_ADMIN.email.toLowerCase()
        ? { ...u, password: PRIMARY_ADMIN.password, role: "Super Admin" as AdminRole }
        : { ...u, role: (u.role || "Manager") as AdminRole },
    );
    return synced;
  } catch {
    return [PRIMARY_ADMIN];
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([PRIMARY_ADMIN]);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Initialize users and restore active session
  useEffect(() => {
    const loadedUsers = readStoredUsers();
    setUsers(loadedUsers);

    try {
      const activeSessionEmail = localStorage.getItem(SESSION_KEY);
      if (activeSessionEmail) {
        const found = loadedUsers.find(
          (u) => u.email.toLowerCase() === activeSessionEmail.toLowerCase(),
        );
        if (found) {
          setCurrentUser(found);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      /* ignore */
    }

    setReady(true);
  }, []);

  // Save users to localStorage whenever the list changes
  const persistUsers = useCallback((updatedUsers: AdminUser[]) => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch {
      /* ignore storage quota */
    }
  }, []);

  // Login verification against all authorized users
  const login = useCallback(
    (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const currentList = readStoredUsers();

      const matched = currentList.find(
        (user) => user.email.trim().toLowerCase() === cleanEmail && user.password === password,
      );

      if (!matched) {
        return {
          success: false,
          error: "Invalid email or password. Please check your credentials.",
        };
      }

      setCurrentUser(matched);
      try {
        localStorage.setItem(SESSION_KEY, matched.email);
        localStorage.setItem("kidsstitch-admin", "1"); // Backwards compatibility
      } catch {
        /* ignore */
      }

      return { success: true };
    },
    [],
  );

  // Logout
  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("kidsstitch-admin");
    } catch {
      /* ignore */
    }
  }, []);

  // Add new authorized admin user
  const addUser = useCallback(
    (payload: { name: string; email: string; password: string; role?: AdminRole }) => {
      const cleanName = payload.name.trim();
      const cleanEmail = payload.email.trim().toLowerCase();
      const password = payload.password.trim();
      const role = payload.role || "Manager";

      if (cleanName.length < 2) {
        return { success: false, error: "Name must be at least 2 characters long." };
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(cleanEmail)) {
        return { success: false, error: "Please enter a valid email address." };
      }

      if (password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters long." };
      }

      const currentList = readStoredUsers();
      const exists = currentList.some((u) => u.email.toLowerCase() === cleanEmail);
      if (exists) {
        return { success: false, error: "A user with this email already exists." };
      }

      const newUser: AdminUser = {
        id: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role,
        createdAt: new Date().toISOString(),
      };

      const updated = [...currentList, newUser];
      setUsers(updated);
      persistUsers(updated);

      return { success: true };
    },
    [persistUsers],
  );

  // Remove an authorized admin user
  const removeUser = useCallback(
    (id: string) => {
      if (id === PRIMARY_ADMIN.id) {
        return { success: false, error: "Primary Super Admin cannot be deleted." };
      }

      if (currentUser?.id === id) {
        return { success: false, error: "You cannot delete your own logged-in account." };
      }

      const currentList = readStoredUsers();
      const targetUser = currentList.find((u) => u.id === id);
      if (targetUser && targetUser.email.toLowerCase() === PRIMARY_ADMIN.email.toLowerCase()) {
        return { success: false, error: "Primary Super Admin cannot be deleted." };
      }

      const updated = currentList.filter((u) => u.id !== id);
      setUsers(updated);
      persistUsers(updated);

      return { success: true };
    },
    [currentUser, persistUsers],
  );

  const value = useMemo<AdminAuthValue>(
    () => ({
      ready,
      isAuthenticated: Boolean(currentUser),
      currentUser,
      users,
      login,
      logout,
      addUser,
      removeUser,
    }),
    [ready, currentUser, users, login, logout, addUser, removeUser],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

