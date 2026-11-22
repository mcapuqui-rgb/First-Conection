export default function Card({ icone, titulo, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {icone && <div className="ico" aria-hidden="true">{icone}</div>}
      {titulo && <h3>{titulo}</h3>}
      {children}
    </div>
  )
}
