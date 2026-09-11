import { useState, type FormEvent } from "react";
import { UserPlus, Shield, Trash2, Key, User, Check, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAdminAuth, PRIMARY_ADMIN, type AdminRole } from "@/lib/admin-auth";

export function AdminUserManagement() {
  const { users, currentUser, addUser, removeUser } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("Manager");
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const result = addUser({ name, email, password, role });
    if (!result.success) {
      setError(result.error || "Could not add user");
      return;
    }

    toast.success(`User "${name}" added successfully!`, {
      description: "They can now log into the admin dashboard with their credentials.",
    });

    // Reset form & close dialog
    setName("");
    setEmail("");
    setPassword("");
    setRole("Manager");
    setOpen(false);
  }

  function handleRemove(id: string, userName: string) {
    const res = removeUser(id);
    if (!res.success) {
      toast.error(res.error || "Cannot remove user");
      setPendingDeleteId(null);
      return;
    }
    toast.success(`User "${userName}" removed.`);
    setPendingDeleteId(null);
  }

  function togglePassword(id: string) {
    setShowPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 card-soft">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-foreground">Admin Team & Access</h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary">
              {users.length} {users.length === 1 ? "User" : "Users"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Only authorized users listed below can sign in to this admin dashboard.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full font-extrabold">
              <UserPlus className="mr-1.5 h-4 w-4" />
              Add Admin User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">Add New Admin User</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Enter the details for the new user. They will immediately be able to log in to the admin panel.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="user-name">Full Name</Label>
                <Input
                  id="user-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ali Khan"
                  required
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="user-email">Email Address</Label>
                <Input
                  id="user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ali@example.com"
                  required
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="user-password">Password</Label>
                <Input
                  id="user-password"
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="mt-1.5 rounded-xl font-mono text-sm"
                />
              </div>

              <div>
                <Label htmlFor="user-role">Role</Label>
                <select
                  id="user-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-input bg-transparent px-3 text-sm font-bold text-foreground"
                >
                  <option value="Manager">Manager (Orders & Products)</option>
                  <option value="Staff">Staff (Order Processing)</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>

              {error ? (
                <p className="rounded-xl bg-destructive/10 p-2.5 text-xs font-bold text-destructive" role="alert">
                  {error}
                </p>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full font-extrabold">
                  <Check className="mr-1.5 h-4 w-4" />
                  Save User
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Users Table / List */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-120 text-left text-sm">
          <thead className="border-b border-border text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="pb-3 pl-1">Admin User</th>
              <th className="pb-3">Role</th>
              <th className="pb-3">Password</th>
              <th className="pb-3 text-right pr-1">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => {
              const isPrimary = user.email.toLowerCase() === PRIMARY_ADMIN.email.toLowerCase();
              const isCurrent = currentUser?.email.toLowerCase() === user.email.toLowerCase();
              const isShowingPass = Boolean(showPasswords[user.id]);

              return (
                <tr key={user.id} className="transition-colors hover:bg-muted/30">
                  <td className="py-3.5 pl-1">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 font-extrabold text-primary">
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-extrabold text-foreground">
                          {user.name}
                          {isCurrent ? (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                              You
                            </span>
                          ) : null}
                          {isPrimary ? (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                              Primary
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        user.role === "Super Admin"
                          ? "bg-primary text-primary-foreground"
                          : user.role === "Manager"
                            ? "bg-secondary text-secondary-foreground"
                            : "bg-muted text-foreground"
                      }`}
                    >
                      <Shield className="h-3 w-3" />
                      {user.role}
                    </span>
                  </td>

                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs text-muted-foreground">
                        {isShowingPass ? user.password : "••••••••"}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePassword(user.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title={isShowingPass ? "Hide password" : "Show password"}
                      >
                        {isShowingPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>

                  <td className="py-3.5 text-right pr-1">
                    {isPrimary ? (
                      <span className="text-xs font-bold text-muted-foreground">Permanent</span>
                    ) : pendingDeleteId === user.id ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-full px-2.5 text-xs"
                          onClick={() => handleRemove(user.id, user.name)}
                        >
                          Confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-full px-2 text-xs"
                          onClick={() => setPendingDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-full text-destructive hover:bg-destructive/10"
                        onClick={() => setPendingDeleteId(user.id)}
                        title="Delete this user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
