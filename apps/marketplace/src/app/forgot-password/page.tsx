import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">
                        Şifremi Unuttum
                    </CardTitle>
                    <CardDescription className="text-center">
                        E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">E-posta</Label>
                            <Input id="email" type="email" placeholder="ornek@eposta.com" required />
                        </div>
                        <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                            Sıfırlama Bağlantısı Gönder
                        </Button>
                    </form>
                </CardContent>

                <CardFooter>
                    <div className="text-center text-sm text-gray-600 w-full">
                        <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
                            Giriş sayfasına dön
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
