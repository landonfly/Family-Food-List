import { APP_NAME } from '../appConfig'

// The GrubList logo: a little speech bubble with a check mark inside
// ("everyone chimes in, and it gets ticked off"), followed by the app name.
//
// The picture is decorative (hidden from screen readers) — the name beside
// it is real text, so it is what gets read out.

export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
      {/* the orange speech bubble */}
      <path
        className="logo-bubble"
        d="M10 3h12a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8h-7.2l-6.3 5.1c-.9.7-2.1.1-2.1-1V24A8 8 0 0 1 2 17v-6a8 8 0 0 1 8-8z"
      />
      {/* the white check mark */}
      <path
        className="logo-check"
        d="M10.4 14.3l3.9 3.9 7.5-7.8"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-word">{APP_NAME}</span>
    </span>
  )
}

export default Logo
