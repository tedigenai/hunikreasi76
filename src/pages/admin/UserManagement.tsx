import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { UserProfile, UserRole } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { showError, showSuccess } from "@/utils/toast";

const ROLE_OPTIONS: UserRole[] = ['admin', 'partner', 'user'];
const SUPER_ADMIN_EMAIL = "admin@hunikreasi.com";

// Custom hook to fetch combined user data (Auth + Profile)
const useAllUsers = () => {
    // NOTE: We cannot query auth.users directly from client. 
    // We query profiles and manually add the Super Admin if not present.
    return useSupabaseQuery<Omit<UserProfile, 'email'>>("profiles", "all_profiles");
};

const UserManagement = () => {
  const navigate = useNavigate();
  const { role: currentRole, isLoading: isAuthLoading, user: currentUser } = useAuth();
  const { data: profiles, isLoading: isProfilesLoading, refetch } = useAllUsers();
  
  const updateRoleMutation = useSupabaseMutation("profiles", "all_profiles", "update");

  useEffect(() => {
    if (!isAuthLoading && currentRole !== 'super_admin') {
      showError("Akses ditolak. Hanya Super Admin yang dapat mengakses halaman ini.");
      navigate("/admin-dashboard");
    }
  }, [currentRole, isAuthLoading, navigate]);

  const allUsers: UserProfile[] = React.useMemo(() => {
    if (!profiles) return [];

    // 1. Get all users from profiles (which contains role)
    const userList: UserProfile[] = profiles.map(p => ({
        ...p,
        email: "N/A (Profile Only)", // Email is not stored in profiles table
        last_sign_in_at: "N/A",
    })) as UserProfile[];

    // 2. Manually add Super Admin if they are not in the list (or update their entry)
    if (currentUser && currentUser.email === SUPER_ADMIN_EMAIL) {
        const superAdminProfile = userList.find(u => u.id === currentUser.id);
        if (!superAdminProfile) {
            userList.unshift({
                id: currentUser.id,
                email: SUPER_ADMIN_EMAIL,
                role: 'super_admin',
                created_at: currentUser.created_at,
                last_sign_in_at: currentUser.last_sign_in_at || 'N/A',
            });
        } else {
            superAdminProfile.email = SUPER_ADMIN_EMAIL;
            superAdminProfile.role = 'super_admin';
        }
    }

    // 3. Fetch emails for other users (requires a separate, less efficient query)
    // NOTE: For simplicity and security, we rely on the user's ID and role from the profile table.
    // Fetching all emails from auth.users is generally restricted on the client side.
    // We will use a placeholder for non-Super Admin emails unless we implement an Edge Function.
    
    return userList.sort((a, b) => a.email.localeCompare(b.email));
  }, [profiles, currentUser]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (userId === currentUser?.id && newRole !== 'super_admin') {
        showError("Anda tidak dapat menurunkan peran Super Admin Anda sendiri.");
        return;
    }
    
    // Check if profile exists, if not, insert it first (for new users who just signed up)
    const existingProfile = profiles?.find(p => p.id === userId);

    if (!existingProfile) {
        // This scenario means a user logged in but no profile was created (e.g., if auto-trigger failed).
        // We must insert a profile first.
        const { error: insertError } = await supabase.from('profiles').insert({
            id: userId,
            role: newRole,
        });
        if (insertError) {
            showError(`Gagal membuat profil: ${insertError.message}`);
            return;
        }
        showSuccess("Profil baru dibuat.");
    }

    // Update the role
    updateRoleMutation.mutate({ id: userId, role: newRole }, {
        onSuccess: () => {
            showSuccess(`Peran pengguna berhasil diperbarui menjadi ${newRole}.`);
            refetch();
        },
        onError: (error) => {
            showError(`Gagal memperbarui peran: ${error.message}`);
        }
    });
  };

  if (isAuthLoading || isProfilesLoading || currentRole !== 'super_admin') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Memuat Manajemen Pengguna...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Pengguna & Peran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola peran pengguna (Admin, Mitra, Pengguna Biasa). Super Admin: {SUPER_ADMIN_EMAIL}.
            </p>
            
            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Pengguna Aktif</h3>
            
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Pengguna</TableHead>
                    <TableHead>Email (Placeholder)</TableHead>
                    <TableHead>Peran</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="text-xs max-w-[150px] truncate">{user.id}</TableCell>
                      <TableCell className="font-medium">
                        {user.email === SUPER_ADMIN_EMAIL ? 
                            <span className="font-bold text-red-600">{SUPER_ADMIN_EMAIL}</span> : 
                            user.email
                        }
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            user.role === 'super_admin' ? 'bg-red-100 text-red-800' :
                            user.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                            user.role === 'partner' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                        }`}>
                            {user.role.toUpperCase()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {user.role === 'super_admin' ? (
                            <Button variant="secondary" size="sm" disabled>
                                Super Admin
                            </Button>
                        ) : (
                            <Select 
                                value={user.role} 
                                onValueChange={(newRole) => handleRoleChange(user.id, newRole as UserRole)}
                            >
                                <SelectTrigger className="w-[150px] ml-auto">
                                    <SelectValue placeholder="Ubah Peran" />
                                </SelectTrigger>
                                <SelectContent>
                                    {ROLE_OPTIONS.map(role => (
                                        <SelectItem key={role} value={role}>
                                            {role.charAt(0).toUpperCase() + role.slice(1)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            <Button asChild className="rounded-lg px-6 py-3 text-lg mt-8">
              <Link to="/admin-dashboard">Kembali ke Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default UserManagement;