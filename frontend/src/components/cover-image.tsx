import Image from 'next/image'

export function CoverImage({
  src,
  alt,
  sizes,
  priority = false,
  className = 'aspect-[16/9] w-full object-cover',
}: {
  src: string
  alt: string
  sizes?: string
  priority?: boolean
  className?: string
}) {
  if (!src) {
    return <div className={`${className} bg-[var(--muted)]`} />
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={1280}
      height={720}
      priority={priority}
      unoptimized
      sizes={sizes}
      className={className}
    />
  )
}
