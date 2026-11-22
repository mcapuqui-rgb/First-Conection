export default function Button({ href, variant = 'b1', children, ...rest }) {
  const ext = href && href.startsWith('http')
  return <a className={`btn ${variant}`} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{children}</a>
}
