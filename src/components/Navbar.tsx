import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "हिन्दी" },
  { code: "mr", name: "मराठी" },
];

export const Navbar = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const NavLinks = ({ mobile = false }) => (
    <>
      <Link
        to="/"
        className={`${
          mobile ? "block py-2" : ""
        } text-sm font-medium transition-colors hover:text-primary ${
          isActive("/") ? "text-primary" : "text-foreground"
        }`}
      >
        {t("nav.home")}
      </Link>
      <Link
        to="/compare"
        className={`${
          mobile ? "block py-2" : ""
        } text-sm font-medium transition-colors hover:text-primary ${
          isActive("/compare") ? "text-primary" : "text-foreground"
        }`}
      >
        {t("nav.compare")}
      </Link>
      <Link
        to="/about"
        className={`${
          mobile ? "block py-2" : ""
        } text-sm font-medium transition-colors hover:text-primary ${
          isActive("/about") ? "text-primary" : "text-foreground"
        }`}
      >
        {t("nav.about")}
      </Link>
      <Link
        to="/contact"
        className={`${
          mobile ? "block py-2" : ""
        } text-sm font-medium transition-colors hover:text-primary ${
          isActive("/contact") ? "text-primary" : "text-foreground"
        }`}
      >
        {t("nav.contact")}
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg font-bold">MG</span>
            </div>
            <span className="hidden font-bold sm:inline-block">
              MGNREGA Maharashtra
            </span>
          </Link>

          <div className="hidden items-center space-x-6 md:flex">
            <NavLinks />
          </div>

          <div className="flex items-center space-x-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Globe className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={
                      i18n.language === lang.code
                        ? "bg-accent text-accent-foreground"
                        : ""
                    }
                  >
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="mt-6 flex flex-col space-y-4">
                  <NavLinks mobile />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};
