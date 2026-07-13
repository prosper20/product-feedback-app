import JapahubLogo from '@/assets/japahub-logo.svg'
import HamburgerMenu from '@/assets/shared/mobile/icon-hamburger.svg'
import IconClose from '@/assets/shared/mobile/icon-close.svg'
import Link from 'next/link'
import routes from '@/lib/routes'
import { SignedIn, UserButton } from '@clerk/nextjs'

type Props = {
  isMenuOpen: boolean
  toggleMenu: () => void
}

export default function HeaderLogoPanel({ isMenuOpen, toggleMenu }: Props) {
  return (
    <section className="relative h-[72px] border-b border-@blue-300 bg-white shadow-blue md:h-full md:rounded-dlg md:border-b-0 lg:h-[150px]">
      <div className="relative flex h-full w-full items-center px-6 md:grid md:items-end md:p-6">
        <SignedIn>
          <div className="mr-4 grid place-items-center md:justify-start md:self-start lg:mb-2">
            <UserButton
              appearance={{
                elements: {
                  userButtonAvatarBox: 'w-[34px] h-auto',
                },
              }}
            />
          </div>
        </SignedIn>
        <div className="min-w-0 flex-1">
          <Link href={routes.home} className="inline-block">
            <JapahubLogo className="h-[26px] w-auto shrink-0 md:h-[33px]" />
          </Link>
          <p className="text-xs font-medium text-@gray md:text-[15px]">
            Feedback &amp; Suggestions
          </p>
        </div>
        <button
          type="button"
          className="-mr-1 p-1 text-@blue-800 md:hidden"
          onClick={toggleMenu}
        >
          {isMenuOpen ? <IconClose /> : <HamburgerMenu />}
        </button>
      </div>
    </section>
  )
}
