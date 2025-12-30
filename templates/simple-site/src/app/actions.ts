"use server";

export async function submitContactForm(formData: FormData): Promise<void> {
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');

    // Simulate database delay
    await new Promise(resolve => setTimeout(resolve, 800));

    console.log('Contact form submitted:', { name, email, message });

    // In a real app, you might redirect or handle status differently
}

export async function joinPlatform(email: string) {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('User joined platform:', email);
    return {
        success: true,
        message: "Welcome to the collective. Check your email for access instructions."
    };
}
