import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RefreshCw, Search, Edit, Users } from "lucide-react";
import { toast } from "sonner";
import { EditUserModal, type EditUserModalUser } from "./EditUserModal";

interface UserProfile {
  id: string;
  username: string | null;
  email: string;
  balance: number;
  provider: string | null;
  created_at: string;
  full_name: string | null;
  phone?: string | null;
  winnings_balance?: number;
  deactivated_at?: string | null;
}

export function UserData() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();

    const channel = supabase
      .channel("user-profiles")
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, loadUsers)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    let filtered = users;

    if (searchQuery) {
      filtered = filtered.filter(
        (u) =>
          u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [users, searchQuery]);

  const handleEditClick = (user: UserProfile) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const getProviderBadge = (provider: string | null) => {
    if (provider === "google") {
      return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30">Google</Badge>;
    }
    return <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/30">Email</Badge>;
  };

  return (
    <Card className="bg-card/50 backdrop-blur-xl border-border">
      <CardHeader>
        <CardTitle className="text-foreground">User Data Management</CardTitle>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by email, username, or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted/50 border-border"
            />
          </div>
          <Button onClick={loadUsers} variant="outline" className="w-full sm:w-auto">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-0 sm:px-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted/50 flex items-center justify-center">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="font-medium">No users found</p>
            <p className="text-sm mt-1">Try adjusting your search</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Username</TableHead>
                    <TableHead className="text-muted-foreground">Email</TableHead>
                    <TableHead className="text-muted-foreground">Full Name</TableHead>
                    <TableHead className="text-muted-foreground">Wallet Balance</TableHead>
                    <TableHead className="text-muted-foreground">Provider</TableHead>
                    <TableHead className="text-muted-foreground">Joined</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="border-border hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium text-foreground">
                        {user.username || "-"}
                      </TableCell>
                      <TableCell className="text-sm text-foreground">{user.email}</TableCell>
                      <TableCell className="text-sm text-foreground">{user.full_name || "-"}</TableCell>
                      <TableCell>
                        <span className="font-semibold text-emerald-400">
                          NPR {user.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell>{getProviderBadge(user.provider)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditClick(user)}
                          className="hover:border-sky-500/60 hover:text-sky-400 hover:bg-sky-500/10"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden space-y-4 px-4">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="bg-muted/30 border-border">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-foreground">{user.username || user.email}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                      {getProviderBadge(user.provider)}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground">Wallet Balance</p>
                        <p className="font-semibold text-emerald-400">
                          NPR {user.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Joined</p>
                        <p className="text-sm text-foreground">
                          {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {user.full_name && (
                      <div>
                        <p className="text-xs text-muted-foreground">Full Name</p>
                        <p className="text-sm text-foreground">{user.full_name}</p>
                      </div>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditClick(user)}
                      className="w-full hover:border-sky-500/60 hover:text-sky-400 hover:bg-sky-500/10"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit User
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </CardContent>

      {/* Real-time Edit User Modal matching reference UI/UX */}
      {selectedUser && (
        <EditUserModal
          isOpen={showEditModal}
          user={selectedUser}
          onClose={() => setShowEditModal(false)}
          onUserUpdated={(updatedUser: EditUserModalUser) => {
            setSelectedUser((prev) => (prev ? { ...prev, ...updatedUser } : null));
            setUsers((prev) =>
              prev.map((u) =>
                u.id === updatedUser.id
                  ? {
                      ...u,
                      full_name: updatedUser.full_name,
                      balance: updatedUser.balance,
                    }
                  : u
              )
            );
            loadUsers();
          }}
        />
      )}
    </Card>
  );
}
