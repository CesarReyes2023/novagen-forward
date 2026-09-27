import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logos/logo.svg'

const NAV = [
  ['About', '#story'],
  ['Model', '#model'],
  ['Ventures', '#portfolio'],
  ['Board', '#contact'],
] as const

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const dialog = menuRef.current
    if (!dialog) return

    const previousOverflow = document.body.style.overflow
    const trigger = triggerRef.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    document.documentElement.setAttribute('data-menu-open', '')

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      document.documentElement.removeAttribute('data-menu-open')
      trigger?.focus({ preventScroll: true })
    }
  }, [menuOpen])

  return (
    <>
      <header className="ng-header">
        <a className="ng-header__mark" href="#top">
          <img src={logo} alt="" />
          <span>
            NovaGen Forward<sup>®</sup>
          </span>
        </a>
        <nav className="ng-header__nav" aria-label="Main navigation">
          {NAV.map(([name, href]) => (
            <a key={name} href={href}>
              {name}
            </a>
          ))}
        </nav>
        <button
          ref={triggerRef}
          type="button"
          className="ng-header__menu-trigger"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="navigation-menu"
          aria-haspopup="dialog"
        >
          Menu <span className="ng-menu-dots" />
        </button>
      </header>

      <dialog
        ref={menuRef}
        id="navigation-menu"
        className="ng-menu-overlay"
        aria-label="Navigation menu"
        onCancel={(event) => {
          event.preventDefault()
          setMenuOpen(false)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMenuOpen(false)
        }}
      >
        <button
          type="button"
          className="ng-menu-overlay__close"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          Close
        </button>
        <nav aria-label="Menu navigation">
          {NAV.map(([name, href]) => (
            <a href={href} key={name} onClick={() => setMenuOpen(false)}>
              {name}
            </a>
          ))}
        </nav>
      </dialog>

      <style>{`
        .ng-header {
          position: absolute;
          z-index: 30;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          max-width: var(--page-max);
          margin: auto;
          padding: 4px 24px 0 0;
        }
        .ng-header__mark {
          display: inline-flex;
          align-items: center;
          gap: 0;
          margin-left: clamp(-100px, calc((var(--page-max) - 100vw) / 2 + 24px), 24px);
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          text-decoration: none;
          color: var(--foreground);
          white-space: nowrap;
        }
        .ng-header__mark img {
          width: 140px;
          height: 74px;
          margin-right: -42px;
          object-fit: contain;
        }
        .ng-header__mark sup {
          margin-left: -2px;
          font-size: 1em;
          vertical-align: super;
          letter-spacing: 0;
        }
        .ng-header__nav {
          display: flex;
          align-items: center;
          gap: 27px;
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .ng-header__nav a {
          position: relative;
          padding: 12px 0;
          color: var(--muted-foreground);
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.3s ease;
        }
        .ng-header__nav a::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 5px;
          height: 1px;
          background: currentColor;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
        }
        .ng-header__nav a:hover,
        .ng-header__nav a:focus-visible {
          color: var(--foreground);
        }
        .ng-header__nav a:hover::after,
        .ng-header__nav a:focus-visible::after {
          transform: scaleX(1);
        }
        .ng-header__menu-trigger {
          padding: 0;
          min-height: 44px;
          flex-shrink: 0;
          background: none;
          border: 0;
          color: var(--foreground);
          font: inherit;
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }
        .ng-menu-dots {
          display: inline-flex;
          gap: 4px;
          transition: gap 0.25s ease;
        }
        .ng-header__menu-trigger:hover .ng-menu-dots,
        .ng-header__menu-trigger:focus-visible .ng-menu-dots {
          gap: 9px;
        }
        .ng-menu-dots::before,
        .ng-menu-dots::after {
          content: '';
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: var(--foreground);
        }

        .ng-menu-overlay {
          position: fixed;
          z-index: 40;
          inset: 0;
          flex-direction: column;
          width: 100%;
          height: 100%;
          height: 100dvh;
          max-width: none;
          max-height: none;
          margin: 0;
          border: 0;
          color: var(--foreground);
          background: var(--background);
          padding: 40px 24px;
          overscroll-behavior: contain;
        }
        .ng-menu-overlay[open] {
          display: flex;
          animation: ng-menu-in 0.35s cubic-bezier(0.2, 0.7, 0.25, 1) both;
        }
        .ng-menu-overlay::backdrop {
          background: var(--background);
        }
        .ng-menu-overlay__close {
          align-self: flex-end;
          border: 0;
          background: none;
          color: var(--foreground);
          font: inherit;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          min-width: 64px;
          min-height: 44px;
        }
        .ng-menu-overlay nav {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: auto 0;
          align-items: flex-start;
        }
        .ng-menu-overlay nav a {
          color: var(--foreground);
          text-decoration: none;
          text-transform: uppercase;
          font-family: var(--font-body);
          font-weight: 300;
          font-size: clamp(32px, 8vw, 64px);
          line-height: 1.15;
          transition:
            color 0.3s,
            transform 0.3s;
        }
        .ng-menu-overlay nav a:hover,
        .ng-menu-overlay nav a:focus-visible {
          color: var(--accent-blue);
          transform: translateX(18px);
        }
        .ng-header a:focus-visible,
        .ng-header button:focus-visible,
        .ng-menu-overlay a:focus-visible,
        .ng-menu-overlay button:focus-visible {
          outline: 1px solid currentColor;
          outline-offset: 6px;
          border-radius: 2px;
        }

        @keyframes ng-menu-in {
          from {
            opacity: 0;
            transform: translateY(-25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 640px) {
          .ng-header {
            padding: 4px 20px 0;
            gap: 12px;
          }
          .ng-header__nav {
            display: none;
          }
          .ng-header__mark {
            margin-left: 0;
            font-size: clamp(9px, 2.7vw, 12px);
            letter-spacing: 0.1em;
          }
          .ng-header__mark img {
            width: 72px;
            height: 42px;
            margin-right: -22px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ng-menu-overlay[open] {
            animation: none;
          }
          .ng-header__nav a,
          .ng-header__nav a::after,
          .ng-menu-dots,
          .ng-menu-overlay nav a {
            transition: none;
          }
          .ng-menu-overlay nav a:hover,
          .ng-menu-overlay nav a:focus-visible {
            transform: none;
          }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .ng-header {
            padding: 4px 24px 0;
          }
          .ng-header__nav {
            display: none;
          }
          .ng-header__mark {
            margin-left: 0;
          }
          .ng-header__mark img {
            width: 100px;
            height: auto;
            margin-right: -30px;
          }
        }
      `}</style>
    </>
  )
}
