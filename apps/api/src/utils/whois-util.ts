import whois from 'whois-json';

export interface WhoisResult {
    available: boolean;
    domain: string;
    details?: any;
    error?: string;
}

/**
 * Check if a domain is available for registration
 */
export async function checkDomainAvailability(domain: string): Promise<WhoisResult> {
    try {
        const results = await whois(domain);

        // Logic for availability varies by registrar/whois server output
        // Common indicators of availability:
        // - "Not found"
        // - "Available"
        // - No "Registrant" field or "Creation Date"

        // Some libraries return an empty object or a specific field if not found
        const data = results as any;

        // Check standard fields that indicate registration
        const isRegistered = data.registrar || data.registrant || data.creationDate || data.created;

        // Also check if the response explicitly says "not found" or similar in the raw data
        const rawLower = JSON.stringify(data).toLowerCase();
        const notFoundText = rawLower.includes('not found') || rawLower.includes('no match') || rawLower.includes('available');

        return {
            available: !isRegistered || notFoundText,
            domain,
            details: data,
        };
    } catch (error: any) {
        console.error(`Whois lookup error for ${domain}:`, error);
        return {
            available: false,
            domain,
            error: error.message,
        };
    }
}
