/* Pages that use the homepage palette (.landing-theme): the homepage, every
   page a homepage widget opens, and Contact, so each click feels like the same site. */
export function isLandingThemePath(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/physiotherapy" ||
    pathname === "/gym" ||
    pathname === "/for-good" ||
    pathname === "/for-business" ||
    pathname === "/contact-us" ||
    pathname.startsWith("/services/")
  );
}

