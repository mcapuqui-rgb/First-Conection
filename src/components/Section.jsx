export default function Section({ id, titulo, subtitulo, alt = false, children }) {
  return (
    <section id={id} className={alt ? 'alt' : ''}>
      <div className="w">
        {titulo && <h2>{titulo}</h2>}
        {subtitulo && <p className="sub">{subtitulo}</p>}
        {children}
      </div>
    </section>
  )
}
