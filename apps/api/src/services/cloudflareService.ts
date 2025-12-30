import axios from 'axios';

export class CloudflareService {
    private apiToken = process.env.CLOUDFLARE_API_TOKEN;
    private accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    private tunnelId = process.env.CLOUDFLARE_TUNNEL_ID;
    private mainDomain = process.env.MAIN_DOMAIN || 'digitalcrossmarketing.com';

    private get tunnelBaseUrl() {
        return `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/cfd_tunnel/${this.tunnelId}/configurations`;
    }

    private get dnsBaseUrl() {
        return `https://api.cloudflare.com/client/v4/zones`;
    }

    private get headers() {
        return {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
        };
    }

    /**
     * Domain için Zone ID bulur (Sadece kendi ana domainimiz ise)
     */
    private async getZoneId(domain: string): Promise<string | null> {
        // Eğer domain bizim ana domainimizin alt domaini değilse DNS yönetimi yapma
        if (!domain.endsWith(this.mainDomain)) {
            return null;
        }

        try {
            const response = await axios.get(`${this.dnsBaseUrl}?name=${this.mainDomain}`, { headers: this.headers });
            const zones = response.data.result;
            return zones.length > 0 ? zones[0].id : null;
        } catch (error) {
            console.error('❌ Error finding Zone ID:', error);
            return null;
        }
    }

    /**
     * Tünel konfigürasyonunu güncelleyerek yeni domaini ekler. 
     * EĞER ALT DOMAIN ISE (*.maindomain) İŞLEM YAPMAZ (Wildcard handle eder).
     */
    async addDomainToTunnel(domain: string) {
        // 1. KONTROL: Eğer domain bir alt domain ise (örn: demoblog.digitalcrossmarketing.com)
        // ve wildcard yapınız varsa işleme gerek yok.
        if (domain.endsWith(this.mainDomain) && domain !== this.mainDomain) {
            console.log(`ℹ️ Internal subdomain detected: ${domain}. Skipping Cloudflare API (Handled by wildcard *).`);
            return;
        }

        if (!this.apiToken || !this.accountId || !this.tunnelId) {
            console.warn('⚠️ Cloudflare credentials missing. Skipping automation.');
            return;
        }

        try {
            // 2. TÜNEL GÜNCELLEME (Public Hostname) - SADECE DIŞ DOMAINLER İÇİN
            const response = await axios.get(this.tunnelBaseUrl, { headers: this.headers });
            const currentConfig = response.data.result.config;
            const ingress = currentConfig.ingress || [];

            if (!ingress.some((item: any) => item.hostname === domain)) {
                const catchAll = ingress.pop();
                ingress.push({
                    hostname: domain,
                    service: 'http://traefik:80'
                });
                if (catchAll) ingress.push(catchAll);
                else ingress.push({ service: 'http://traefik:80' });

                await axios.put(this.tunnelBaseUrl, { config: { ingress } }, { headers: this.headers });
                console.log(`✅ External domain added to Cloudflare Tunnel: ${domain}`);
            }
        } catch (error: any) {
            console.error('❌ Cloudflare automation failed:', error.response?.data || error.message);
            throw new Error(`Cloudflare update failed: ${error.message}`);
        }
    }

    /**
     * Domaini tünelden kaldırır (Eğer eklenmişse)
     */
    async removeDomainFromTunnel(domain: string) {
        // Alt domainler zaten eklenmediği için işlem yapmaya gerek yok
        if (domain.endsWith(this.mainDomain) && domain !== this.mainDomain) {
            return;
        }

        if (!this.apiToken || !this.accountId || !this.tunnelId) return;

        try {
            const response = await axios.get(this.tunnelBaseUrl, { headers: this.headers });
            const currentConfig = response.data.result.config;
            let ingress = currentConfig.ingress || [];

            const originalLength = ingress.length;
            ingress = ingress.filter((item: any) => item.hostname !== domain);

            if (ingress.length !== originalLength) {
                await axios.put(this.tunnelBaseUrl, { config: { ingress } }, { headers: this.headers });
                console.log(`✅ External domain removed from Cloudflare Tunnel: ${domain}`);
            }
        } catch (error: any) {
            console.error('❌ Cloudflare Tunnel remove failed:', error.response?.data || error.message);
        }
    }
}

export const cloudflareService = new CloudflareService();
