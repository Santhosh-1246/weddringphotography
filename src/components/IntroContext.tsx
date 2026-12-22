"use client";

import { createContext, useContext, useState, useCallback } from "react";

interface IntroContextValue {
  introActive: boolean;
  introDone: boolean;
  navbarLogoReady: boolean;
  setIntroActive: (v: boolean) => void;
  finishIntro: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  introActive: false,
  introDone: true,
  navbarLogoReady: true,
  setIntroActive: () => {},
  finishIntro: () => {},
});

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introActive, setIntroActive] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [navbarLogoReady, setNavbarLogoReady] = useState(true);

  const handleSetActive = useCallback((active: boolean) => {
    setIntroActive(active);
    if (active) {
      setIntroDone(false);
      setNavbarLogoReady(false);
    } else {
      setIntroDone(true);
      setNavbarLogoReady(true);
    }
  }, []);

  const finishIntro = useCallback(() => {
    setIntroActive(false);
    setIntroDone(true);
    setNavbarLogoReady(true);
  }, []);

  return (
    <IntroContext.Provider
      value={{
        introActive,
        introDone,
        navbarLogoReady,
        setIntroActive: handleSetActive,
        finishIntro,
      }}
    >
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro() {
  return useContext(IntroContext);
}
