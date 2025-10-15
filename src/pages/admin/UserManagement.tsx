import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import AdminLayout from "@/components/layout/AdminLayout";

const UserManagement = () => {
  return (
    <AdminLayout title="Manajemen Pengguna">
      <Card className="w-full rounded-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Manajemen Pengguna</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg text-muted-foreground">
            Di sini Anda dapat melihat, menambah, mengedit, atau menghapus pengguna.
          </p>
          {/* Placeholder for user management table/form */}
          <div className="mt-8 p-4 border rounded-md bg-muted/20">
            <p className="text-muted-foreground">
              Tabel daftar pengguna akan ditampilkan di sini.
            </p>
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default UserManagement;