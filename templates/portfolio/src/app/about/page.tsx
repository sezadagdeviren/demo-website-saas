import Image from 'next/image'

export default function About() {
  const skills = [
    'UI/UX Design',
    'Web Development',
    'Branding',
    'Photography',
    'Illustration',
    'Motion Graphics',
    'React',
    'Next.js',
    'Tailwind CSS',
    'TypeScript',
    'Figma',
    'Adobe Creative Suite'
  ]
  
  const experiences = [
    {
      title: 'Senior Designer',
      company: 'Creative Agency Inc.',
      period: '2020 - Present',
      description: 'Lead designer for major client projects, managing a team of junior designers and collaborating with developers to deliver high-quality digital products.'
    },
    {
      title: 'UI/UX Designer',
      company: 'Tech Solutions Ltd.',
      period: '2017 - 2020',
      description: 'Designed user interfaces and experiences for web and mobile applications, conducted user research, and created wireframes and prototypes.'
    },
    {
      title: 'Graphic Designer',
      company: 'Design Studio Co.',
      period: '2015 - 2017',
      description: 'Created visual designs for print and digital media, including branding materials, marketing collateral, and social media assets.'
    }
  ]
  
  const education = [
    {
      degree: 'Master of Fine Arts in Design',
      institution: 'Design University',
      period: '2013 - 2015'
    },
    {
      degree: 'Bachelor of Arts in Visual Communication',
      institution: 'Creative Arts College',
      period: '2009 - 2013'
    }
  ]
  
  return (
    <div className="pt-24">
      {/* About Hero */}
      <section className="section">
        <div className="container">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">About Me</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-lg mb-6">
                I'm Alex Johnson, a passionate designer and developer with over 10 years of experience creating digital experiences that delight users and help businesses grow.
              </p>
              <p className="text-muted mb-6">
                My journey in design began when I was studying visual communication in college. I was fascinated by how design could influence perception and behavior. This fascination led me to pursue a career in digital design, where I've had the opportunity to work with clients across various industries.
              </p>
              <p className="text-muted">
                My approach combines aesthetic sensibility with technical knowledge to create solutions that are not only beautiful but also functional and user-friendly. I believe that good design should be accessible to everyone and that simplicity often leads to the most elegant solutions.
              </p>
            </div>
            
            <div className="relative aspect-square max-w-md mx-auto lg:ml-auto">
              <Image
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000"
                alt="Alex Johnson"
                fill
                className="object-cover rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Skills */}
      <section className="section bg-foreground/5">
        <div className="container">
          <h2 className="section-title">Skills & Expertise</h2>
          
          <div className="flex flex-wrap gap-3">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-background rounded-full text-sm font-medium shadow-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>
      
      {/* Experience */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Work Experience</h2>
          
          <div className="space-y-8">
            {experiences.map((exp, index) => (
              <div key={index} className="border-l-4 border-primary-500 pl-6">
                <h3 className="text-xl font-medium">{exp.title}</h3>
                <p className="text-primary-600 font-medium mt-1">{exp.company}</p>
                <p className="text-muted text-sm mt-1">{exp.period}</p>
                <p className="mt-3">{exp.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Education */}
      <section className="section bg-foreground/5">
        <div className="container">
          <h2 className="section-title">Education</h2>
          
          <div className="space-y-6">
            {education.map((edu, index) => (
              <div key={index} className="border-l-4 border-secondary-500 pl-6">
                <h3 className="text-xl font-medium">{edu.degree}</h3>
                <p className="text-secondary-600 font-medium mt-1">{edu.institution}</p>
                <p className="text-muted text-sm mt-1">{edu.period}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="bg-primary-600 text-white rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-3xl font-serif font-bold mb-4">Let's Work Together</h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-8">
              I'm always open to discussing new projects, creative ideas or opportunities to be part of your vision.
            </p>
            <a href="/contact" className="inline-block px-8 py-3 bg-white text-primary-600 rounded-lg font-medium transition-colors hover:bg-white/90">
              Get In Touch
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
