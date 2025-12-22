import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function ContactPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold mb-4">Bize Ulaşın</h1>
                <p className="text-gray-600">Sorularınız veya destek için bizimle iletişime geçebilirsiniz.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Mesaj Gönderin</CardTitle>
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
                                        <Input id="email" type="email" placeholder="eposta@ornek.com" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Konu</Label>
                                    <Input id="subject" placeholder="Nasıl yardımcı olabiliriz?" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Mesajınız</Label>
                                    <Textarea id="message" placeholder="Mesajınızı buraya yazın..." className="min-h-[150px]" />
                                </div>
                                <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Gönder</Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                                    <Mail className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-semibold">E-posta</p>
                                    <p className="text-sm text-gray-600">destek@demosaas.com</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                                    <Phone className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-semibold">Telefon</p>
                                    <p className="text-sm text-gray-600">+90 (212) 555 0000</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                                    <MapPin className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-semibold">Adres</p>
                                    <p className="text-sm text-gray-600">İstanbul, Türkiye</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
