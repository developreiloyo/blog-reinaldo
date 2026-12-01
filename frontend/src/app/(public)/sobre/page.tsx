import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'About',
  description: 'Reinaldo Loyo works in technical support, networks, infrastructure, and code, and deploys with Docker and PostgreSQL.',
}

const skills = [
  {
    label: 'Network',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="12" cy="5"  r="2.5" />
        <circle cx="4"  cy="19" r="2.5" />
        <circle cx="20" cy="19" r="2.5" />
        <line x1="12" y1="7.5" x2="4"  y2="16.5" />
        <line x1="12" y1="7.5" x2="20" y2="16.5" />
      </svg>
    ),
  },
  {
    label: 'Code',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="8 7 3 12 8 17" />
        <polyline points="16 7 21 12 16 17" />
      </svg>
    ),
  },
  {
    label: 'Docker',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="8" width="5" height="5" />
        <rect x="8" y="8" width="5" height="5" />
        <rect x="13" y="8" width="5" height="5" />
        <rect x="8" y="3" width="5" height="5" />
        <path d="M3 13h16v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3z" />
      </svg>
    ),
  },
  {
    label: 'PostgreSQL',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
        <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
      </svg>
    ),
  },
]

const contacts = [
  {
    label: 'Email',
    value: 'reinaldoloyo@gmail.com',
    href: 'mailto:reinaldoloyo@gmail.com',
    external: false,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" />
        <polyline points="2,4 12,13 22,4" />
      </svg>
    ),
  },
  {
    label: 'Code',
    value: 'github.com/developreiloyo',
    href: 'https://github.com/developreiloyo',
    external: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.091-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/reinaldoloyo',
    href: 'https://www.linkedin.com/in/reinaldoloyo/',
    external: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.5 8.5h4V24h-4V8.5zM8.5 8.5h3.84v2.11h.05c.53-1.01 1.84-2.08 3.79-2.08 4.05 0 4.8 2.67 4.8 6.14V24h-4v-6.86c0-1.64-.03-3.74-2.28-3.74-2.28 0-2.63 1.78-2.63 3.62V24h-4V8.5z" />
      </svg>
    ),
  },
]

export default function AboutPage() {
  return (
    <>
      {/* ── Quién soy ───────────────────────────────────────── */}
      <section className="shell grid gap-10 py-12 md:py-16 lg:grid-cols-12 lg:items-start">

        {/* Foto */}
        <figure className="lg:col-span-5">
          <div className="relative overflow-hidden border border-[var(--line)]">
            <Image
              src="/reinaldo-trabajando.jpg"
              alt="Reinaldo Loyo working at the computer"
              width={864}
              height={1048}
              priority
              className="h-auto w-full grayscale"
            />
            <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 border-t border-[var(--line)] bg-[var(--bg)]/90 px-5 py-3">
              <span
                className="h-1.5 w-1.5 flex-shrink-0"
                style={{ background: 'var(--accent)' }}
              />
              <span className="meta">Reinaldo Loyo · Infrastructure, networks &amp; code</span>
            </div>
          </div>
        </figure>

        {/* Texto */}
        <div className="flex flex-col lg:col-span-7">
          <p className="meta">About</p>
          <h1 className="display mt-4 text-4xl md:text-6xl">
            About me
            <span style={{ color: 'var(--accent)' }}>.</span>
          </h1>

          <p className="reading mt-8">
            I&apos;m Reinaldo. I work in technical support, networks, and infrastructure, and I also write code and deploy it.
          </p>
          <p className="reading mt-5 text-[var(--muted-foreground)]">
            I have worked in corporate environments of more than 200 people, with Windows servers, LAN and WLAN networks, and Cisco, Mikrotik, and Alcatel-Lucent equipment. I deploy with different tools, and I use Docker and PostgreSQL.
          </p>
          <p className="reading mt-5 text-[var(--muted-foreground)]">
            These days I spend more time understanding AI and where technology is heading. I write about that work here, and I also write in other languages.
          </p>

          {/* Skills */}
          <div className="mt-10 flex flex-wrap gap-0 border-t border-[var(--line)]">
            {skills.map((skill) => (
              <div
                key={skill.label}
                className="flex items-center gap-3 border-r border-[var(--line)] py-5 pr-8 mr-8 last:border-r-0 last:mr-0"
              >
                <div
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center border border-[var(--line)]"
                  style={{ color: 'var(--accent)' }}
                >
                  {skill.icon}
                </div>
                <span className="meta">{skill.label}</span>
              </div>
            ))}
          </div>

          {/* CTA + Socials */}
          <div className="mt-8 flex flex-col gap-5 border-t border-[var(--line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <a href="mailto:reinaldoloyo@gmail.com" className="btn-line self-start">
              Start a conversation
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>

            <div className="flex items-center gap-2">
              <span className="meta mr-2">Contact</span>
              {contacts.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  title={c.value}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex h-9 w-9 items-center justify-center border border-[var(--line)] text-[var(--muted-foreground)] transition-colors hover:border-[var(--foreground)] hover:text-[var(--foreground)]"
                >
                  {c.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
