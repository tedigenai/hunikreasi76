import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";
import Logo from "@/components/Logo";

const SUPER_ADMIN_EMAIL = "admin@hunikreasi.com";
const SUPER_ADMIN_PASSWORD = "password123";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // --- LOGIKA OTENTIKASI SEMENTARA UNTUK SUPER ADMIN ---
    if (email === SUPER_ADMIN_EMAIL && password === SUPER_ADMIN_PASSWORD) {
      localStorage.setItem("isLoggedIn", "true"); 
      localStorage.setItem("userRole", "admin"); // Set role to admin
      showSuccess("Login berhasil! Selamat datang, Super Admin.");
      navigate("/admin-dashboard");
    } else {
      showError("Email atau kata sandi Super Admin salah. Silakan coba lagi.");
    }
    // --- AKHIR LOGIKA OTENTIKASI SEMENTARA ---
  };

  return (
    <div className="flex min-h-[calc(100vh-128px)] items-center justify-center bg-huni-blue-pastel/10 dark:bg-background">
      <Card className="w-full max-w-md rounded-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo variant="horizontal" textClassName="text-3xl" iconClassName="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Login Super Admin</CardTitle>
          <CardDescription className="text-muted-foreground">
            Masukkan kredensial Super Admin Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder={SUPER_ADMIN_EMAIL}
                required
                className="rounded-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Kata Sandi</Label>
                {/* Admin forgot password might be a different flow or not needed */}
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
            <Button type="submit" className="w-full rounded-lg py-3 text-lg">
              Login Admin
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Bukan admin?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Login sebagai Pengguna
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;