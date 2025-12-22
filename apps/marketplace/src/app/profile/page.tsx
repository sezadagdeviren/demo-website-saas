import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ProfilePage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">Profil Ayarları</h1>

            <div className="grid gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Kişisel Bilgiler</CardTitle>
                        <CardDescription>Profil bilgilerinizi buradan güncelleyebilirsiniz.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Ad Soyad</Label>
                                    <Input id="name" placeholder="Adınız" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">E-posta</Label>
                                    <Input id="email" type="email" placeholder="eposta@ornek.com" disabled />
                                </div>
                            </div>
                            <Button className="bg-indigo-600 hover:bg-indigo-700">Değişiklikleri Kaydet</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Şifre Güncelleme</CardTitle>
                        <CardDescription>Hesap güvenliğiniz için düzenli olarak şifrenizi yenileyin.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="current-password">Mevcut Şifre</Label>
                                <Input id="current-password" type="password" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">Yeni Şifre</Label>
                                    <Input id="new-password" type="password" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
                                    <Input id="confirm-password" type="password" />
                                </div>
                            </div>
                            <Button className="bg-indigo-600 hover:bg-indigo-700">Şifreyi Güncelle</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
