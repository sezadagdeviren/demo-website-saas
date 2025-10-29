import ContactSection from '@/components/ContactSection'

export default function Contact() {
  return (
    <div className="pt-24">
      <div className="container mb-12">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Contact Me</h1>
        <p className="text-lg text-muted max-w-3xl">
          I'm always interested in hearing about new projects and opportunities. Whether you have a question about my work, want to discuss a potential collaboration, or just want to say hello, feel free to reach out using the form below.
        </p>
      </div>
      
      <ContactSection />
    </div>
  )
}
