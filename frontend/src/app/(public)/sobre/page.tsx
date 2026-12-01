import type { Metadata } from 'next'
import Image from 'next/image'

export const metadata: Metadata = {
  title: 'Quién soy',
  description: 'Reinaldo Loyo trabaja en soporte técnico, redes e infraestructura, y escribe para mostrar ese oficio y practicarlo en otros idiomas.',
}

const skills = [
  {
    label: 'Red',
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
    label: 'Servidor',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <rect x="2" y="3"  width="20" height="7" />
        <rect x="2" y="14" width="20" height="7" />
        <circle cx="6" cy="6.5"  r="1" fill="currentColor" stroke="none" />
        <circle cx="6" cy="17.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Diagnóstico',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  },
]

const contacts = [
  {
    label: 'Correo',
    value: 'reinaldo@mikai.blog',
    href: 'mailto:reinaldo@mikai.blog',
    cta: 'Escribir un mensaje',
    external: false,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" />
        <polyline points="2,4 12,13 22,4" />
      </svg>
    ),
  },
  {
    label: 'Código',
    value: 'github.com/developreiloyo',
    href: 'https://github.com/developreiloyo',
    cta: 'Explorar perfil',
    external: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.091-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.741 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
      </svg>
    ),
  },
  {
    label: 'X',
    value: 'x.com/mikaiblog',
    href: 'https://x.com/mikaiblog',
    cta: 'Seguir en X',
    external: true,
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
              alt="Reinaldo Loyo trabajando frente al computador"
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
              <span className="meta">Reinaldo Loyo · Infraestructura &amp; Redes</span>
            </div>
          </div>
        </figure>

        {/* Texto */}
        <div className="flex flex-col lg:col-span-7">
          <p className="meta">Quién soy</p>
          <h1 className="display mt-4 text-4xl md:text-6xl">
            Sobre mí
            <span style={{ color: 'var(--accent)' }}>.</span>
          </h1>

          <p className="reading mt-8">
            Hola, soy Reinaldo. Me apasiona la tecnología y trabajo en soporte técnico, redes e infraestructura.
          </p>
          <p className="reading mt-5 text-[var(--muted-foreground)]">
            He trabajado en ambientes corporativos de más de 200 personas: servidores Windows, redes LAN y WLAN, y equipos Cisco, Mikrotik y Alcatel-Lucent. El oficio está en diagnosticar con precisión, hablar claro y dejar escrito lo que se resolvió.
          </p>
          <p className="reading mt-5 text-[var(--muted-foreground)]">
            Este blog es la excusa para mostrar una parte de lo que sé hacer. Sobre todo, es el lugar donde escribo en otros idiomas y refuerzo lo que ya conozco.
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
            <a href="#contacto" className="btn-line self-start">
              Inicia una conversación
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>

            <div className="flex items-center gap-2">
              <span className="meta mr-2">Contacto</span>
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

      {/* ── Inicia una conversación ─────────────────────────── */}
      <section id="contacto" className="border-t border-[var(--line)]">
        <div className="shell grid gap-10 py-16 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl md:text-4xl">Inicia una conversación.</h2>
          </div>
          <div className="lg:col-span-7">
            {contacts.map((c, i) => (
              <div
                key={c.label}
                className={`flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between${i < contacts.length - 1 ? ' border-b border-[var(--line)]' : ''}`}
              >
                <div>
                  <p className="meta">{c.label}</p>
                  <p className="mt-1 text-lg">{c.value}</p>
                </div>
                <a
                  href={c.href}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={i === 0 ? 'btn-solid' : 'meta text-[var(--foreground)] underline underline-offset-4'}
                >
                  {c.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
