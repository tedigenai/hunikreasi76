import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";
import Logo from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

const SUPER_ADMIN_EMAIL = "admin@hunikreasi.com";

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { fetchUserRole } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (email === SUPER_ADMIN_EMAIL) {
        showError("Email ini adalah untuk Super Admin. Silakan gunakan halaman Login Admin.");
        setIsSubmitting(false);
        return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      showError(`Login gagal: ${error.message}`);
    } else if (data.user) {
      const role = await fetchUserRole(data.user.id);
      showSuccess(`Login berhasil! Selamat datang, ${role}.`);
      
      if (role === 'admin' || role === 'super_admin') {
        navigate("/admin-dashboard");
      } else {
        navigate("/"); 
      }
    }
    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-[calc(100vh-128px)] items-center justify-center bg-huni-blue-pastel/10 dark:bg-background">
      <Card className="w-full max-w-md rounded-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo variant="horizontal" textClassName="text-3xl" iconClassName="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Login ke Huni Kreasi</CardTitle>
          <CardDescription className="text-muted-foreground">
            Masukkan email dan kata sandi Anda untuk melanjutkan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                className="rounded-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Kata Sandi</Label>
                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                  Lupa kata sandi?
                </Link>
              </div>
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
              {isSubmitting ? "Memproses..." : "Login"}
            </Button>
          </form>
          {/* Tautan Daftar Sekarang dihapus */}
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Login sebagai admin?{" "}
            <Link to="/admin-login" className="text-primary hover:underline">
              Klik di sini
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserLogin;