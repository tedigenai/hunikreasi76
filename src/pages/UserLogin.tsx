import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // --- LOGIKA OTENTIKASI SEMENTARA UNTUK PENGGUNA BIASA ---
    // Dalam aplikasi produksi, ini harus diganti dengan panggilan API ke backend
    // atau layanan otentikasi seperti Supabase.
    if (email === "user@example.com" && password === "password") {
      showSuccess("Login berhasil! Selamat datang, Pengguna.");
      navigate("/"); // Arahkan ke beranda atau dashboard pengguna
    } else {
      showError("Email atau kata sandi salah. Silakan coba lagi.");
    }
    // --- AKHIR LOGIKA OTENTIKASI SEMENTARA ---
  };

  return (
    <div className="flex min-h-[calc(100vh-128px)] items-center justify-center bg-huni-blue-pastel/10 dark:bg-background">
      <Card className="w-full max-w-md rounded-lg shadow-lg">
        <CardHeader className="text-center">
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
            <Button type="submit" className="w-full rounded-lg py-3 text-lg">
              Login
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link to="/register" className="text-primary hover:underline">
              Daftar Sekarang
            </Link>
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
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