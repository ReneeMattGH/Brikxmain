import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wallet, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount, useConnect, useDisconnect } from 'wagmi';

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Wallet", path: "/wallet" },
    { name: "Dashboard", path: "/dashboard" },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleWalletClick = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect({ connector: connectors[0] });
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <>
      {/* Desktop Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="fixed top-0 left-0 right-0 z-50 hidden lg:block"
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between bg-card/80 backdrop-blur-md px-5 py-3 rounded-xl border border-border/50">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <span className="text-sm font-bold text-accent-foreground">B</span>
              </div>
              <span className="text-lg font-heading font-semibold">Brikx</span>
            </Link>

            {/* Center Nav Links */}
            <div className="flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 text-sm rounded-md transition-colors ${
                    isActive(link.path)
                      ? "text-foreground bg-muted"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Wallet Button */}
            <Button 
              onClick={handleWalletClick} 
              size="sm" 
              variant={isConnected ? "outline" : "accent"}
              className="gap-2"
            >
              <Wallet className="w-4 h-4" />
              {isConnected && address ? formatAddress(address) : "Connect"}
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="fixed top-0 left-0 right-0 z-50 lg:hidden"
      >
        <div className="px-4 py-3">
          <div className="flex items-center justify-between bg-card/80 backdrop-blur-md px-4 py-3 rounded-xl border border-border/50">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <span className="text-sm font-bold text-accent-foreground">B</span>
              </div>
              <span className="text-lg font-heading font-semibold">Brikx</span>
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button onClick={handleWalletClick} size="sm" variant="ghost" className="hidden sm:flex gap-2">
                <Wallet className="w-4 h-4" />
                {isConnected && address ? formatAddress(address) : "Connect"}
              </Button>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-2 bg-card/95 backdrop-blur-md rounded-xl border border-border/50 overflow-hidden"
              >
                <div className="p-2 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={`block px-4 py-2.5 text-sm rounded-lg transition-colors ${
                        isActive(link.path)
                          ? "text-foreground bg-muted"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                    >
                      {link.name}
                    </Link>
                  ))}
                  <div className="pt-2 px-2 sm:hidden">
                    <Button onClick={handleWalletClick} size="sm" variant="accent" className="w-full gap-2">
                      <Wallet className="w-4 h-4" />
                      {isConnected && address ? formatAddress(address) : "Connect Wallet"}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>
    </>
  );
};
