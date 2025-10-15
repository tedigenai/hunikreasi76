import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import Logo from '@/components/Logo';

const AuthPage = () => {
  const navigate = useNavigate();
  const { session, role } = useAuth();

  useEffect(() => {
    if (session) {
      // Redirect based on role after login
      if (role === 'admin' || role === 'super_admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/');
      }
    }
  }, [session, role, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-huni-blue-pastel/10 dark:bg-background">
      <Card className="w-full max-w-md rounded-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo variant="horizontal" textClassName="text-3xl" iconClassName="h-10 w-10" />
          </div>
        </CardHeader>
        <CardContent>
          <Auth
            supabaseClient={supabase}
            appearance={{ theme: ThemeSupa }}
            providers={[]}
            theme="light"
            view="sign_in"
            localization={{
              variables: {
                sign_up: {
                  email_label: 'Alamat Email',
                  password_label: 'Buat Kata Sandi',
                  button_label: 'Daftar',
                  social_provider_text: 'Masuk dengan {{provider}}',
                  link_text: 'Belum punya akun? Daftar',
                  additional_data: {
                    first_name: 'Nama Depan',
                    last_name: 'Nama Belakang',
                  }
                },
                sign_in: {
                    email_label: 'Alamat Email',
                    password_label: 'Kata Sandi Anda',
                    button_label: 'Login',
                    social_provider_text: 'Masuk dengan {{provider}}',
                    link_text: 'Sudah punya akun? Login',
                },
                forgotten_password: {
                    email_label: 'Alamat Email',
                    password_label: 'Kata Sandi Anda',
                    button_label: 'Kirim instruksi reset',
                    link_text: 'Lupa kata sandi?',
                }
              },
            }}
            additionalData={{
                sign_up: ['first_name', 'last_name']
            }}
          />
        </CardContent>
        <CardFooter className="text-center text-sm pt-4">
            <p className="w-full">
                <Link to="/admin-login" className="text-primary hover:underline">
                    Login sebagai Admin?
                </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AuthPage;