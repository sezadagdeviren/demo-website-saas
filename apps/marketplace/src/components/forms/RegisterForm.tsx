'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'İsim gerekli')
    .min(2, 'İsim en az 2 karakter olmalı'),
  email: z
    .string()
    .min(1, 'E-posta gerekli')
    .email('Geçerli bir e-posta adresi girin'),
  password: z
    .string()
    .min(1, 'Şifre gerekli')
    .min(8, 'Şifre en az 8 karakter olmalı')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Şifre en az 1 büyük harf, 1 küçük harf ve 1 rakam içermeli'
    ),
  confirmPassword: z.string().min(1, 'Şifre tekrarı gerekli'),
  terms: z.boolean().refine((val) => val === true, 'Kullanım koşullarını kabul etmelisiniz'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Şifreler eşleşmiyor',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // API call to register
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
        }),
      });

      if (response.ok) {
        // Auto login after successful registration
        await login(data.email, data.password);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Kayıt olurken bir hata oluştu');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt olurken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <div>
        <Label htmlFor="name">İsim Soyisim</Label>
        <Input
          id="name"
          type="text"
          placeholder="Ahmet Yılmaz"
          {...register('name')}
          className={errors.name ? 'border-red-500' : ''}
        />
        {errors.name && (
          <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="email">E-posta</Label>
        <Input
          id="email"
          type="email"
          placeholder="ornek@email.com"
          {...register('email')}
          className={errors.email ? 'border-red-500' : ''}
        />
        {errors.email && (
          <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="password">Şifre</Label>
        <Input
          id="password"
          type="password"
          placeholder="En az 8 karakter"
          {...register('password')}
          className={errors.password ? 'border-red-500' : ''}
        />
        {errors.password && (
          <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          En az 8 karakter, 1 büyük harf, 1 küçük harf ve 1 rakam
        </p>
      </div>

      <div>
        <Label htmlFor="confirmPassword">Şifre Tekrarı</Label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Şifrenizi tekrar girin"
          {...register('confirmPassword')}
          className={errors.confirmPassword ? 'border-red-500' : ''}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-red-600 mt-1">{errors.confirmPassword.message}</p>
        )}
      </div>

      <div className="flex items-start">
        <div className="flex h-6 items-center">
          <input
            id="terms"
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
            {...register('terms')}
          />
        </div>
        <div className="ml-3 text-sm leading-6">
          <label htmlFor="terms" className="text-gray-500">
            <Link href="/terms" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Kullanım Koşulları
            </Link>
            {' '}ve{' '}
            <Link href="/privacy" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Gizlilik Politikası
            </Link>
            'nı kabul ediyorum
          </label>
          {errors.terms && (
            <p className="text-sm text-red-600 mt-1">{errors.terms.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
        {isLoading ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur'}
      </Button>
    </form>
  );
}
