import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { Logo } from './brand/Logo';
import { ROUTES } from '../config/navigation';
import { PRODUCTS } from '../data/products';
import { SOLUTIONS } from '../data/solutions';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [openMenuState, setOpenMenuState] = useState<{
    menu: 'products' | 'solutions';
    path: string;
  } | null>(null);
  const location = useLocation();

  const mobileOpen = mobileOpenPath === location.pathname;
  const openMenu = openMenuState?.path === location.pathname ? openMenuState.menu : null;
  const setOpenMenu = (menu: 'products' | 'solutions' | null) =>
    setOpenMenuState(menu ? { menu, path: location.pathname } : null);
  const toggleMobile = () =>
    setMobileOpenPath((prev) => (prev === location.pathname ? null : location.pathname));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'text-limeaccent-400'
        : 'text-forest-100/90 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5' : 'py-4'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-6 ${
            scrolled
              ? 'border border-limeaccent-400/20 bg-forest-950/92 shadow-editorial backdrop-blur-xl'
              : 'border border-white/15 bg-forest-900/75 backdrop-blur-md'
          }`}
        >
          {/* Logo */}
          <Link to={ROUTES.home} className="group flex items-center" aria-label="MSolutions home">
            <Logo
              variant="horizontal"
              tone="dark-bg"
              size="md"
              className="transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary Navigation">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={linkClass}>
              About
            </NavLink>

            {/* Products Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('products')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-limeaccent-400'
                      : 'text-forest-100/90 hover:bg-white/10 hover:text-white'
                  }`
                }
                aria-expanded={openMenu === 'products'}
              >
                Products
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </NavLink>

              <AnimatePresence>
                {openMenu === 'products' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full w-72 pt-2"
                  >
                    <div className="rounded-2xl border border-forest-100/15 bg-forest-950/95 p-2 shadow-editorial backdrop-blur-xl">
                      {PRODUCTS.map((product) => (
                        <Link
                          key={product.slug}
                          to={`/products/${product.slug}`}
                          className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-forest-800/80"
                        >
                          <p className="text-sm font-semibold text-warmwhite">{product.name}</p>
                          <p className="text-xs text-forest-100/70">{product.category}</p>
                        </Link>
                      ))}
                      <div className="mt-1 border-t border-white/10 pt-1">
                        <Link
                          to="/products"
                          className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-limeaccent-400 hover:bg-white/5"
                        >
                          View Full Catalogue
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Solutions Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('solutions')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <NavLink
                to="/solutions"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-limeaccent-400'
                      : 'text-forest-100/90 hover:bg-white/10 hover:text-white'
                  }`
                }
                aria-expanded={openMenu === 'solutions'}
              >
                Solutions
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </NavLink>

              <AnimatePresence>
                {openMenu === 'solutions' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full w-80 pt-2"
                  >
                    <div className="grid grid-cols-2 gap-1 rounded-2xl border border-forest-100/15 bg-forest-950/95 p-2.5 shadow-editorial backdrop-blur-xl">
                      {SOLUTIONS.map((sol) => (
                        <Link
                          key={sol.slug}
                          to={`/solutions/${sol.slug}`}
                          className="rounded-xl px-3 py-2.5 transition-colors hover:bg-forest-800/80"
                        >
                          <p className="text-sm font-semibold text-warmwhite">{sol.shortTitle}</p>
                          <p className="text-[11px] text-forest-100/65">{sol.group}</p>
                        </Link>
                      ))}
                      <Link
                        to="/calculator"
                        className="col-span-2 mt-1 flex items-center justify-between rounded-xl border border-limeaccent-400/25 bg-limeaccent-400/10 px-3.5 py-2 text-xs font-semibold text-limeaccent-400 hover:bg-limeaccent-400/20"
                      >
                        Solar Savings Calculator
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/projects" className={linkClass}>
              Projects
            </NavLink>
            <NavLink to="/resources" className={linkClass}>
              Resources
            </NavLink>
            <NavLink to="/contact" className={linkClass}>
              Contact
            </NavLink>
          </nav>

          {/* CTA + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <Link
              to="/contact?type=quotation"
              className="group hidden items-center gap-1.5 rounded-xl bg-limeaccent-400 px-4 py-2 text-sm font-semibold text-forest-950 shadow-lime-glow transition-all hover:bg-limeaccent-300 md:inline-flex"
            >
              Request a Quote
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={toggleMobile}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 p-2 text-warmwhite lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 top-[4.6rem] z-40 max-h-[82vh] overflow-y-auto rounded-2xl border border-limeaccent-400/20 bg-forest-950/98 p-5 shadow-editorial backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Solar Products', to: '/products' },
                { label: 'Solar Solutions', to: '/solutions' },
                { label: 'Projects Portfolio', to: '/projects' },
                { label: 'Savings Calculator', to: '/calculator' },
                { label: 'Blog & Resources', to: '/resources' },
                { label: 'Contact & Enquiry', to: '/contact' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-forest-800 text-limeaccent-400'
                        : 'text-warmwhite hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/contact?type=quotation"
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-limeaccent-400 py-3.5 text-sm font-semibold text-forest-950"
              >
                Request a Quote
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
