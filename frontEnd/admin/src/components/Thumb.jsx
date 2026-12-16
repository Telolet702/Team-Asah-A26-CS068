export default function Thumb({ src, className }) {
  return src ? (
    <img src={src} alt="" className={`shrink-0 object-cover ${className}`} />
  ) : (
    <span className={`block shrink-0 bg-blush ${className}`} />
  )
}
