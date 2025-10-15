import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";
import Logo from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { fetchUserRole, signOut } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      showError(`Login gagal: ${error.message}`);
      setIsSubmitting(false);
      return;
    }

    if (data.user) {
      const role = await fetchUserRole(data.user.id);
      
      if (role === 'admin' || role === 'super_admin') {
        showSuccess(`Login berhasil! Selamat datang, ${role.replace('_', ' ')}.`);
        navigate("/admin-dashboard");
      } else {
        showError("Akses ditolak. Akun ini bukan akun admin.");
        await signOut(); // Sign out the non-admin user immediately
        navigate("/admin-login");
      }
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-background">
      <Card className="w-full max-w-md rounded-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo variant="horizontal" textClassName="text-3xl" iconClassName="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Admin Panel Login</CardTitle>
          <CardDescription className="text-muted-foreground">
            Masukkan kredensial admin Anda untuk melanjutkan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email Admin</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                required
                className="rounded-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                required
                className="rounded-md"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full rounded-lg py-3 text-lg" disabled={isSubmitting}>
              {isSubmitting ? "Memproses..." : "Login Admin"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center text-sm">
            <p className="w-full">
                Bukan admin? <Link to="/login" className="text-primary hover:underline">Login sebagai pengguna</Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AdminLogin;