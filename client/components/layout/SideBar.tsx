import React, { useCallback, useState } from "react";
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import GitHubIcon from '@mui/icons-material/GitHub';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { useLocation } from "wouter";
import { css, styled, useColorScheme, Tabs, AppBarProps, ButtonProps, AppBar, Tab, ButtonBase, Theme, svgIconClasses, tabsClasses, IconButton, Toolbar, Drawer, drawerClasses, tabClasses, alpha } from "@mui/material";
import type { ComponentSelector } from "@mui/styled-engine";
import Furigana from "../Furigana";
import Link from "../Link";

interface SidebarProps extends AppBarProps {
  children?: React.ReactNode;
}

export default function SideBar({ children, ...rest }: SidebarProps) {
  const { mode, setMode } = useColorScheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  
  const onMobileOpen = useCallback(() => setMobileOpen(true), []);
  const onMobileClose = useCallback(() => setMobileOpen(false), []);
  const onLightMode = useCallback(() => setMode("light"), [setMode]);
  const onDarkMode = useCallback(() => setMode("dark"), [setMode]);
  const [location, navigate] = useLocation();
  
  const onNavigate = useCallback((ev: React.SyntheticEvent, location: string) => {
    ev.preventDefault();
    navigate(location);
    setMobileOpen(false);
  }, [navigate]);
  
  children ??= (
    <>
      <Tabs orientation="vertical"
            textColor="inherit"
            value={location}
            onChange={onNavigate}>
        <NavTab value="/">
          <Furigana under="Moe Moe Kanji" serif weight={700}>萌[も]え 萌[も]え 漢[かん] 字[じ]</Furigana>
        </NavTab>
        <NavTab value="/kana">
          <Furigana under="Kana" serif weight={700}>仮[か]名[な]</Furigana>
        </NavTab>
        <NavTab value="/kanji">
          <Furigana under="Kanji" serif weight={700}>漢[かん]字[じ]</Furigana>
        </NavTab>
        <NavTab value="/words">
          <Furigana under="Words" serif weight={700}>単[たん]語[ご]</Furigana>
        </NavTab>
        <NavTab value="/grammar">
          <Furigana under="Grammar" serif weight={700}>文[ぶん]法[ぽう]</Furigana>
        </NavTab>
        <NavTab value="/resources">
          <Furigana under="Resources" serif weight={700}>教[きょう]材[ざい]</Furigana>
        </NavTab>
      </Tabs>
      
      <Spacer />
      
      <ButtonTab component={Link} to="https://github.com/funmaker/moemoekanji" external>
        <GitHubIcon fontSize="small" />
        <Furigana under="ギットハブ" serif weight={700}>GitHub</Furigana>
      </ButtonTab>
      
      {mode === "dark"
        ? (
          <ButtonTab key="modeSwitch" onClick={onLightMode}>
            <DarkModeIcon fontSize="small" />
            <Furigana under="Light Theme" serif weight={700}>ライトモード</Furigana>
          </ButtonTab>
        )
        : (
          <ButtonTab key="modeSwitch" onClick={onDarkMode}>
            <LightModeIcon fontSize="small" />
            <Furigana under="Dark Theme" serif weight={700}>ダークテーマ</Furigana>
          </ButtonTab>
        )}
    </>
  );
  
  return (
    <>
      <DesktopSidebar position="sticky" {...rest}>{children}</DesktopSidebar>
      
      <MobileAppBar position="sticky" {...rest}>
        <Toolbar>
          <MobileTitle>
            <Furigana under="Moe Moe Kanji" serif weight={700}>萌[も]え 萌[も]え 漢[かん] 字[じ]</Furigana>
          </MobileTitle>
          
          <MobileMenuOpenButton color="inherit" onClick={onMobileOpen}>
            <MenuIcon />
          </MobileMenuOpenButton>
        </Toolbar>
      </MobileAppBar>
      
      <MobileSidebar anchor="left" open={mobileOpen} onClose={onMobileClose}>
        <MobileMenuCloseButton onClick={onMobileClose}>
          <CloseIcon />
        </MobileMenuCloseButton>
        
        {children}
      </MobileSidebar>
    </>
  );
}

interface NavButtonProps extends ButtonProps {
  value: string;
}

function NavTab({ value, children, ...rest }: NavButtonProps) {
  return <StyledTab value={value}
                    component="a"
                    href={value}
                    label={children}
                    tabIndex={0}
                    {...rest}
                    onClick={preventDefault} />;
}

const preventDefault = (ev: React.SyntheticEvent) => ev.preventDefault();

const patternBackground = (theme: Theme) => css`
  background: url("/static/images/pattern-footer.svg") local, ${theme.palette.background.paper};
  text-shadow: ${theme.palette.background.paper} 2px 2px;
  filter: hue-rotate(var(--gayming-hue));
`;

const DesktopSidebar = styled(AppBar)(({ theme }) => css`
  flex: 0 0 15rem;
  height: 100dvh;
  overflow: hidden auto;
  user-select: none;
  ${patternBackground(theme)}
  
  .${tabsClasses.root} {
    flex-shrink: 0;
  }
  
  ${theme.breakpoints.down("md")} {
    display: none;
  }
`);

const StyledTab = styled(Tab)(({ theme }) => css`
  font-size: 1.75rem;
  color: ${theme.palette.text.primary};
  padding: 1rem 0;
  border-bottom: ${theme.palette.divider} 1px solid;
  opacity: 1.0;
  max-width: none;
  
  &:not(.${tabClasses.selected}) {
    color: ${alpha(theme.palette.text.primary, 0.6)};
  }
`) as typeof Tab;

const ButtonTab = styled(ButtonBase)(({ theme }) => css`
  display: flex;
  padding: 1rem 0 1rem 3rem;
  color: ${theme.palette.text.primary};
  font-size: 1.5rem;
  border-bottom: ${theme.palette.divider} 1px solid;
  
  .${svgIconClasses.root} {
    position: absolute;
    left: 1rem;
  }
`) as typeof ButtonBase & ComponentSelector;

const MobileMenuCloseButton = styled(ButtonBase)(({ theme }) => css`
  flex: 0 0 4rem;
  border-bottom: ${theme.palette.divider} 1px solid;
  
  .${svgIconClasses.root} {
    position: absolute;
    right: 1.5rem;
  }
`);

const Spacer = styled("div")(({ theme }) => css`
  flex: 1;
  box-shadow: 0 -1px 0 0 ${theme.palette.divider} inset;
`);

const MobileAppBar = styled(AppBar)(({ theme }) => css`
  user-select: none;
  ${patternBackground(theme)}
  
  ${theme.breakpoints.up("md")} {
    display: none;
  }
`);

const MobileTitle = styled("div")`
  margin: 0 auto;
  font-size: 1.4rem;
`;

const MobileSidebar = styled(Drawer)(({ theme }) => css`
  .${drawerClasses.paper} {
    width: 100dvw;
    user-select: none;
    ${patternBackground(theme)}
    
    ${theme.breakpoints.up("sm")} {
      max-width: 20em;
    }
  }
  
  .${tabsClasses.root} {
    flex-shrink: 0;
  }
  
  ${theme.breakpoints.up("md")} {
    display: none;
  }
  
  ${ButtonTab} {
    padding-right: 3rem;
  }
`);

const MobileMenuOpenButton = styled(IconButton)`
  position: absolute;
  right: 1rem;
`;
