import React, { useCallback } from "react";
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import GitHubIcon from '@mui/icons-material/GitHub';
import { useLocation } from "wouter";
import { css, styled, useColorScheme, Tabs, AppBarProps, ButtonProps, AppBar, keyframes, Tab, ButtonBase, Theme, svgIconClasses } from "@mui/material";
import Furigana from "../Furigana";
import Link from "../Link";

interface SidebarProps extends AppBarProps {
  children?: React.ReactNode;
}

export default function SideBar({ children, ...rest }: SidebarProps) {
  const { mode, setMode } = useColorScheme();
  
  const onLightMode = useCallback(() => setMode("light"), [setMode]);
  const onDarkMode = useCallback(() => setMode("dark"), [setMode]);
  const [location, navigate] = useLocation();
  
  const onNavigate = useCallback((ev: React.SyntheticEvent, location: string) => {
    console.log(location);
    ev.preventDefault();
    navigate(location);
  }, [navigate]);
  
  if(children) return <StyledSidebar position="sticky" {...rest}>{children}</StyledSidebar>;
  else return (
    <StyledSidebar position="sticky" {...rest}>
      <Tabs orientation="vertical"
            variant="scrollable"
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
      </Tabs>
      
      <Spacer />
      
      <ButtonTab key="modeSwitch" component={Link} to="https://github.com/funmaker/moe-moe-kanji" external>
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
    </StyledSidebar>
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

const sidebarAnim = keyframes`
  0%   { filter: hue-rotate(0); }
  100% { filter: hue-rotate(360deg); }
`;

const StyledSidebar = styled(AppBar)(({ theme }) => css`
  flex: 0 0 15rem;
  height: 100vh;
  background: url("/static/images/pattern-footer.svg"), ${theme.palette.background.paper};
  animation: ${sidebarAnim} 60s infinite linear;
`);

const tabTextStyles = (theme: Theme) => css`
  font-size: 1.75rem;
  color: ${theme.palette.text.primary};
  text-shadow: ${theme.palette.background.paper} 2px 2px;
  padding: 1rem 0;
  
  &:not(:last-child) {
    border-bottom: ${theme.palette.divider} 1px solid;
  }
`;

const StyledTab = styled(Tab)(({ theme }) => tabTextStyles(theme)) as typeof Tab;
const ButtonTab = styled(ButtonBase)(({ theme }) => css`
  ${tabTextStyles(theme)}
  
  display: flex;
  padding-left: 3rem;
  font-size: 1.5rem;
  
  .${svgIconClasses.root} {
    position: absolute;
    left: 1rem;
  }
`) as typeof ButtonBase;

const Spacer = styled("div")(({ theme }) => css`
  flex: 1;
  
  &:not(:last-child) {
    border-bottom: ${theme.palette.divider} 1px solid;
  }
`);
