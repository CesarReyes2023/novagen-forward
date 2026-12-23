import novagen from '../assets/logos/novagen.svg'

export default function BrandMark() {
  return (
    <>
      <img
        className="novagen-emblem"
        src={novagen}
        alt=""
        width="48"
        height="48"
      />
      <span>
        NovaGen <b>Forward</b>
      </span>
    </>
  )
}
