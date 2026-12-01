import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Quién soy',
  description: 'Reinaldo Loyo escribe sobre tecnología, crecimiento personal e idiomas.',
}

export default function AboutPage() {
  return (
    <>
      <section className="shell pb-16 pt-12 md:pt-16">
        <p className="meta">Quién soy</p>
        <h1 className="display mt-4 max-w-3xl text-4xl md:text-6xl">Sobre mí.</h1>
        <p className="reading mt-6 max-w-xl text-[var(--muted-foreground)]">
          Hola, soy Reinaldo. Escribo sobre tecnología, crecimiento personal e idiomas.
        </p>
      </section>

      <section className="border-t border-[var(--line)]">
        <div className="shell grid gap-10 py-16 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="display text-3xl md:text-4xl">Inicia una conversación.</h2>
          </div>
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-4 border-b border-[var(--line)] py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="meta">Correo</p>
                <p className="mt-1 text-lg">reinaldo@mikai.blog</p>
              </div>
              <a href="mailto:reinaldo@mikai.blog" className="btn-solid">
                Escribir un mensaje
              </a>
            </div>
            <div className="flex flex-col gap-4 border-b border-[var(--line)] py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="meta">Código</p>
                <p className="mt-1 text-lg">github.com/developreiloyo</p>
              </div>
              <a
                href="https://github.com/developreiloyo"
                className="meta text-[var(--foreground)] underline underline-offset-4"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explorar perfil
              </a>
            </div>
            <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="meta">X</p>
                <p className="mt-1 text-lg">x.com/mikaiblog</p>
              </div>
              <a
                href="https://x.com/mikaiblog"
                className="meta text-[var(--foreground)] underline underline-offset-4"
                target="_blank"
                rel="noopener noreferrer"
              >
                Seguir en X
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
