const express = require('express');
const { PrismaClient } = require('@prisma/client');
const path = require('path');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));

app.get('/api/content', async (req, res) => {
    try {
        const host = req.headers.host; // Örn: alis-shop.digitalcrossmarketing.com
        const domainParts = host.split('.');

        // Host üzerinden slug'ı bul (Örn: "alis-shop")
        const slug = domainParts[0];

        // Veritabanında bu slug'a ait siteyi bul
        const site = await prisma.site.findFirst({
            where: {
                OR: [
                    { slug: slug },
                    { domains: { some: { domain: host } } }
                ]
            },
            include: { configuration: true }
        });

        if (!site) {
            return res.status(404).json({ error: "Site bulunamadı", host: host });
        }

        res.json({
            name: site.name,
            config: site.configuration || { description: "Shared mode active." }
        });
    } catch (error) {
        console.error('❌ Shared App Error:', error);
        res.status(500).json({ error: "Sunucu hatası" });
    }
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Shared Multi-Tenant App is running on port ${PORT}`);
});
