export default function Card({ icone, titulo, children, className = '', style }) {
  return (
    <div className={`card ${className}`} style={style}>
      {icone && <div className="ico" aria-hidden="true">{icone}</div>}
      {titulo && <h3>{titulo}</h3>}
      {children}
    </div>
  )
}
