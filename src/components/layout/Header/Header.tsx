/* eslint-disable @typescript-eslint/indent */
import {
  Badge,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
  Link,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  useDisclosure,
} from '@nextui-org/react';
import dynamic from 'next/dynamic';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';

import LogoIcon from '../../../assets/images/logo.svg';
import { IS_PRO_OPEN } from '../../../constants/pro';
import { ARE_PROMOTIONS_OPEN } from '../../../constants/promotion';
import { useLocalStorage } from '../../../hooks/useLocalStorage';
import { useSession } from '../../../hooks/useSession';
import { useSignUpCreatorModal } from '../../../hooks/useSignUpCreatorModal';
import { trackConversion } from '../../../lib/analytics';
import { Layout } from '../../../typings/layout';
import { LazySignInModal } from '../../auth/SignInModal/LazySignInModal';
import { Avatar } from '../../various/Avatar';
import { Icon } from '../../various/Icon';

// Signed-in only; keeps the real-time socket client out of the bundle for visitors.
const HeaderNotificationsButtons = dynamic(
  () => import('./HeaderNotificationsButtons').then((mod) => mod.HeaderNotificationsButtons),
  { ssr: false },
);

export const Header = () => {
  const router = useRouter();
  const [isNavbarOpen, setIsNavbarOpen] = React.useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isSignedIn, currentUser, signOut } = useSession();
  const { open: openSignUpCreatorModal } = useSignUpCreatorModal();
  const [theme, setTheme] = useLocalStorage<Layout.Theme>({ key: 'theme', defaultValue: 'light' });

  React.useEffect(() => {
    setIsNavbarOpen(false);
  }, [router.pathname]);

  const proStatus = currentUser?.role === 'professional' ? currentUser.pro?.status : undefined;
  const isProMember = proStatus === 'active' || proStatus === 'past_due';
  // Members can always get to their plan, even if Pro is closed to new ones.
  const hasProLink = isProMember || (IS_PRO_OPEN && currentUser?.role === 'professional');

  // What we sell, so it stands out from the rest of the menu.
  const paidItems = [
    ...(hasProLink || (IS_PRO_OPEN && !currentUser)
      ? [
          {
            label: 'Clipper Pro',
            href: '/pro',
            onClick: () => !isProMember && trackConversion('pro_offer_clicked', { placement: 'menu' }),
          },
        ]
      : []),
    ...(ARE_PROMOTIONS_OPEN && currentUser?.role === 'creator'
      ? [
          {
            label: 'Promote a job',
            href: `/profile/${currentUser._id}/jobs`,
            onClick: undefined,
          },
        ]
      : []),
  ];

  const navigationItems = [
    ...(isSignedIn
      ? [
          {
            label: 'Feed',
            href: '/',
          },
          {
            label: 'Jobs',
            href: '/jobs',
          },
          {
            label: 'Clippers',
            href: '/professionals',
          },
          {
            label: 'Dashboard',
            href: '/dashboard',
          },
          ...(currentUser?.role === 'admin'
            ? [
                {
                  label: 'Admin panel',
                  href: '/admin',
                },
              ]
            : []),
        ]
      : [
          // Server-rendered links for signed-out visitors (and crawlers) to the main public hubs.
          {
            label: 'Hire clippers',
            href: '/hire',
          },
          {
            label: 'Clipping jobs',
            href: '/clipping-jobs',
          },
          {
            label: 'Guides',
            href: '/guides',
          },
          {
            label: 'Free tools',
            href: '/tools',
          },
        ]),
  ];

  const resourceItems = [
    {
      as: NextLink,
      href: '/guides',
      label: 'Guides',
      key: 'guides',
    },
    {
      as: NextLink,
      href: '/compare',
      label: 'Compare',
      key: 'compare',
    },
    {
      as: NextLink,
      href: '/glossary',
      label: 'Glossary',
      key: 'glossary',
    },
    {
      as: NextLink,
      href: '/tools',
      label: 'Free tools',
      key: 'tools',
    },
  ];

  const commonItems = [
    ...resourceItems,
    {
      as: NextLink,
      href: '/faq',
      label: 'FAQ',
      key: 'faq',
    },
    {
      as: NextLink,
      href: '/contact',
      label: 'Contact',
      key: 'contact',
    },
  ];

  const signedSections = [
    [
      {
        as: NextLink,
        href: `/profile/${currentUser?._id}`,
        label: 'My profile',
        key: 'myProfile',
      },
      {
        as: NextLink,
        href: '/dashboard',
        label: 'Dashboard',
        key: 'dashboard',
      },
    ],
    [
      {
        as: NextLink,
        href: `/profile/${currentUser?._id}/jobs`,
        label: 'My jobs',
        key: 'myJobs',
      },
      {
        as: NextLink,
        href: '/chat',
        label: 'Messages',
        key: 'messages',
      },
      {
        as: NextLink,
        href: `/profile/${currentUser?._id}/connections`,
        label: 'Connections',
        key: 'connections',
      },
    ],
    [
      hasProLink
        ? {
            as: NextLink,
            href: '/pro',
            label: 'Clipper Pro',
            key: 'clipperPro',
            description: isProMember ? 'See your boosts and plan' : 'Get your applications seen first',
          }
        : {
            label: 'Kreatli Marketplace Premium',
            key: 'kreatli-premium',
            description: 'Coming soon',
          },
      ...commonItems,
      {
        label: 'Sign out',
        key: 'signOut',
        className: 'text-danger',
        color: 'danger' as const,
      },
    ],
  ];

  const handleUserMenuAction = (key: React.Key) => {
    if (key === 'signOut') {
      signOut();
    }
  };

  // Visitors get these in the menu on phones; the footer has them on every screen.
  const mobileItems = isSignedIn
    ? navigationItems
    : [...navigationItems, ...commonItems.filter(({ href }) => !navigationItems.some((item) => item.href === href))];

  const handleSignUpAction = (key: React.Key) => {
    if (key === 'creator') {
      openSignUpCreatorModal();

      return;
    }

    router.push(`/signup/${key}`);
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <Navbar
      isBlurred
      maxWidth="xl"
      className="shadow-medium z-50"
      isMenuOpen={isNavbarOpen}
      onMenuOpenChange={setIsNavbarOpen}
    >
      <NavbarContent>
        <NavbarMenuToggle className="md:hidden w-11 h-11" aria-label="Toggle navigation" />
        <NavbarItem>
          <NavbarBrand>
            <NextLink href="/" aria-label="Kreatli Marketplace">
              <LogoIcon viewBox="0 0 90 22" />
            </NextLink>
            {currentUser?.role === 'admin' && (
              <Badge content="admin" size="sm" color="secondary" variant="flat">
                <div className="opacity-0">__</div>
              </Badge>
            )}
          </NavbarBrand>
        </NavbarItem>
      </NavbarContent>
      {navigationItems.length > 0 && (
        <NavbarContent justify="center" className="hidden md:flex gap-3 lg:gap-4">
          {navigationItems.map(({ label, ...rest }) => (
            <NavbarItem key={label} isActive={router.pathname === rest.href}>
              <Link as={NextLink} color="foreground" {...rest}>
                {label}
              </Link>
            </NavbarItem>
          ))}
          {paidItems.map(({ label, ...rest }) => (
            <NavbarItem key={label} isActive={router.asPath === rest.href}>
              <Link
                as={NextLink}
                color="secondary"
                className="gap-1 whitespace-nowrap rounded-full bg-secondary-100 ring-1 ring-secondary-300 px-3 py-1.5 font-semibold text-secondary-600"
                {...rest}
              >
                <Icon icon="star" size={16} className="max-lg:hidden" />
                {label}
              </Link>
            </NavbarItem>
          ))}
        </NavbarContent>
      )}
      <NavbarContent justify="end">
        <NavbarItem className={isSignedIn ? 'flex items-center' : 'hidden sm:flex items-center'}>
          {isSignedIn && <HeaderNotificationsButtons />}
          <Button
            isIconOnly
            aria-label="Toggle theme"
            variant="light"
            color="secondary"
            className="text-foreground w-11 min-w-11 h-11"
            radius="full"
            onClick={toggleTheme}
          >
            <Icon icon="sun" />
          </Button>
        </NavbarItem>
        {!isSignedIn && (
          <NavbarItem>
            <Button variant="light" className="h-11 px-3 min-w-0" onClick={onOpen}>
              Sign in
            </Button>
          </NavbarItem>
        )}
        {!isSignedIn && (
          <NavbarItem>
            <Dropdown>
              <DropdownTrigger>
                <Button color="secondary" className="h-11">
                  Sign up
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="Sign up" variant="flat" color="secondary" onAction={handleSignUpAction}>
                <DropdownItem key="creator">As a creator</DropdownItem>
                <DropdownItem key="professional">As a clipper</DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        )}
        {isSignedIn && (
          <NavbarItem>
            <Dropdown>
              <DropdownTrigger>
                <Avatar
                  as="button"
                  aria-label="Your account"
                  src={currentUser?.avatarUrl}
                  color="secondary"
                  className="bg-secondary/20 text-secondary w-11 h-11"
                  name={currentUser?.name}
                />
              </DropdownTrigger>
              <DropdownMenu
                aria-label="User menu"
                disabledKeys={['kreatli-premium']}
                variant="flat"
                onAction={handleUserMenuAction}
              >
                {signedSections.map((section, index) => (
                  <DropdownSection key={index} showDivider={signedSections.length - 1 !== index}>
                    {section.map(({ label, ...rest }) => (
                      <DropdownItem {...rest}>{label}</DropdownItem>
                    ))}
                  </DropdownSection>
                ))}
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        )}
      </NavbarContent>
      <NavbarMenu className="pt-4">
        {paidItems.map(({ label, ...rest }) => (
          <NavbarMenuItem key={label}>
            <Link
              as={NextLink}
              color="secondary"
              className="w-full min-h-11 gap-2 rounded-large bg-secondary-100 px-3 font-semibold text-secondary-600"
              size="lg"
              {...rest}
            >
              <Icon icon="star" size={18} />
              {label}
            </Link>
          </NavbarMenuItem>
        ))}
        {mobileItems.map(({ label, href }) => (
          <NavbarMenuItem key={label}>
            <Link as={NextLink} href={href} color="foreground" className="w-full min-h-11" size="lg">
              {label}
            </Link>
          </NavbarMenuItem>
        ))}
        {!isSignedIn && (
          <NavbarMenuItem>
            <Link as="button" color="foreground" className="w-full min-h-11" size="lg" onClick={toggleTheme}>
              {theme === 'light' ? 'Use dark theme' : 'Use light theme'}
            </Link>
          </NavbarMenuItem>
        )}
      </NavbarMenu>
      <LazySignInModal isOpen={isOpen} onClose={onClose} />
    </Navbar>
  );
};
